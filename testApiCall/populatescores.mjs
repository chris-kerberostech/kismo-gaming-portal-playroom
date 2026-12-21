import { execFileSync } from 'node:child_process';

const TABLE_NAME = process.env.DYNAMODB_TABLE_NAME || 'Kismouser';
const PAGE_SIZE = 100;
const APPLY_CHANGES = process.argv.includes('--apply');
const HELP_REQUESTED = process.argv.includes('--help') || process.argv.includes('-h');

function printUsage() {
  console.log(`Usage: node testApiCall/populatescores.mjs [--apply]

Scans the DynamoDB ${TABLE_NAME} table and plans these changes:
  - Missing score: set score, gamingscore, and totalScore to 0.
  - Defined score: preserve score, set gamingscore to 0 and totalScore to score.

Without --apply, the script only reports the number of records that would change.
Set DYNAMODB_TABLE_NAME to override the table name. AWS CLI credentials and region
must be configured for an identity with DescribeTable, Scan, and UpdateItem access.
The scan reads the full table and consumes DynamoDB read capacity.`);
}

function runAwsCli(args) {
  try {
    const output = execFileSync(
      'aws',
      [...args, '--output', 'json', '--no-cli-pager'],
      {
        encoding: 'utf8',
        maxBuffer: 8 * 1024 * 1024,
      },
    );
    return JSON.parse(output);
  } catch (error) {
    const stderr = error.stderr?.toString().trim();
    throw new Error(
      `AWS CLI command failed${stderr ? `: ${stderr}` : `: ${error.message}`}`,
      { cause: error },
    );
  }
}

function getScoreNumber(attribute, itemKey) {
  if (!attribute || attribute.NULL === true) {
    return null;
  }
  if (typeof attribute.N !== 'string') {
    throw new Error(`Item has a non-numeric score attribute (${itemKey}).`);
  }

  const score = Number(attribute.N);
  if (!Number.isInteger(score)) {
    throw new Error(`Item has a non-integer score attribute (${itemKey}).`);
  }
  return score;
}

function getNumericAttribute(attribute) {
  if (!attribute || attribute.NULL === true) {
    return null;
  }
  if (typeof attribute.N !== 'string') {
    return null;
  }

  const value = Number(attribute.N);
  return Number.isFinite(value) ? value : null;
}

function getAttributeNames(keyAttributes) {
  const attributes = [...new Set([...keyAttributes, 'score', 'gamingscore', 'totalScore'])];
  const names = {};
  const expressions = new Map();

  for (const [index, name] of attributes.entries()) {
    const expressionName = `#attr${index}`;
    names[expressionName] = name;
    expressions.set(name, expressionName);
  }

  return {
    names,
    projectionExpression: attributes
      .map((name) => expressions.get(name))
      .join(', '),
    expressions,
  };
}

function planItemUpdate(item, keyAttributes, expressionNames) {
  const key = Object.fromEntries(
    keyAttributes.map((attribute) => [attribute, item[attribute]]),
  );
  const keySummary = keyAttributes
    .map((attribute) => item[attribute]?.S || item[attribute]?.N || '<key>')
    .join('/');
  const scoreAttribute = item.score;
  const score = getScoreNumber(scoreAttribute, keySummary);
  const gamingScore = getNumericAttribute(item.gamingscore);
  const totalScore = getNumericAttribute(item.totalScore);

  const updateExpression =
    score === null
      ? `SET ${expressionNames.get('score')} = :zero, ${expressionNames.get('gamingscore')} = :zero, ${expressionNames.get('totalScore')} = :zero`
      : `SET ${expressionNames.get('gamingscore')} = :zero, ${expressionNames.get('totalScore')} = :score`;
  const targetTotalScore = score ?? 0;
  const needsUpdate =
    score === null ||
    gamingScore !== 0 ||
    totalScore !== targetTotalScore;
  const expressionAttributeValues =
    score === null
      ? { ':zero': { N: '0' } }
      : { ':zero': { N: '0' }, ':score': { N: String(score) } };
  const conditionExpression = ['score', 'gamingscore', 'totalScore']
    .map((attribute, index) => {
      const expressionName = expressionNames.get(attribute);
      if (item[attribute] === undefined) {
        return `attribute_not_exists(${expressionName})`;
      }

      const expressionValue = `:old${index}`;
      expressionAttributeValues[expressionValue] = item[attribute];
      return `${expressionName} = ${expressionValue}`;
    })
    .join(' AND ');

  return {
    key,
    needsUpdate,
    updateExpression,
    conditionExpression,
    expressionAttributeValues,
  };
}

function scanPage(attributeNames, projectionExpression, lastEvaluatedKey) {
  const args = [
    'dynamodb',
    'scan',
    '--table-name',
    TABLE_NAME,
    '--limit',
    String(PAGE_SIZE),
    '--no-paginate',
    '--projection-expression',
    projectionExpression,
    '--expression-attribute-names',
    JSON.stringify(attributeNames),
  ];

  if (lastEvaluatedKey) {
    args.push('--exclusive-start-key', JSON.stringify(lastEvaluatedKey));
  }

  return runAwsCli(args);
}

function updateItem(plan) {
  runAwsCli([
    'dynamodb',
    'update-item',
    '--table-name',
    TABLE_NAME,
    '--key',
    JSON.stringify(plan.key),
    '--update-expression',
    plan.updateExpression,
    '--condition-expression',
    plan.conditionExpression,
    '--expression-attribute-names',
    JSON.stringify(plan.attributeNames),
    '--expression-attribute-values',
    JSON.stringify(plan.expressionAttributeValues),
  ]);
}

if (HELP_REQUESTED) {
  printUsage();
} else {
  const description = runAwsCli([
    'dynamodb',
    'describe-table',
    '--table-name',
    TABLE_NAME,
  ]);
  const keyAttributes = description.Table?.KeySchema?.map(
    (key) => key.AttributeName,
  );
  if (!keyAttributes?.length || keyAttributes.some((key) => typeof key !== 'string')) {
    throw new Error(`Could not determine the key schema for table ${TABLE_NAME}.`);
  }

  const {
    names: attributeNames,
    projectionExpression,
    expressions,
  } = getAttributeNames(keyAttributes);
  const plans = [];
  let scannedCount = 0;
  let lastEvaluatedKey;

  do {
    const page = scanPage(
      attributeNames,
      projectionExpression,
      lastEvaluatedKey,
    );
    const items = page.Items || [];
    scannedCount += items.length;

    for (const item of items) {
      const plan = planItemUpdate(item, keyAttributes, expressions);
      if (plan.needsUpdate) {
        plans.push({
          ...plan,
          attributeNames,
        });
      }
    }

    lastEvaluatedKey = page.LastEvaluatedKey;
  } while (lastEvaluatedKey && Object.keys(lastEvaluatedKey).length > 0);

  console.log(`Scanned ${scannedCount} records from ${TABLE_NAME}.`);
  console.log(`${plans.length} records need score-field updates.`);

  if (!APPLY_CHANGES) {
    console.log('Dry run only. Re-run with --apply to write these updates.');
  } else {
    for (const plan of plans) {
      updateItem(plan);
    }
    console.log(`Applied updates to ${plans.length} records.`);
  }
}
