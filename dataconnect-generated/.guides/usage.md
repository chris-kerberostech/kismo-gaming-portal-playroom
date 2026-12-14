# Basic Usage

Always prioritize using a supported framework over using the generated SDK
directly. Supported frameworks simplify the developer experience and help ensure
best practices are followed.




### React
For each operation, there is a wrapper hook that can be used to call the operation.

Here are all of the hooks that get generated:
```ts
import { useCreateUser, useCreateChatroom, useCreateTaggedRoom, useRefreshRoomTagMembers, useRecordRoomTagAccess, useJoinChatroom, useIncrementRoomGlobalStat, useRefreshRoomGlobalPeopleStat, useReconcileRoomGlobalStats, useLeaveChatroom } from '@kismoportal-dataconnect/generated/react';
// The types of these hooks are available in react/index.d.ts

const { data, isPending, isSuccess, isError, error } = useCreateUser(createUserVars);

const { data, isPending, isSuccess, isError, error } = useCreateChatroom(createChatroomVars);

const { data, isPending, isSuccess, isError, error } = useCreateTaggedRoom(createTaggedRoomVars);

const { data, isPending, isSuccess, isError, error } = useRefreshRoomTagMembers(refreshRoomTagMembersVars);

const { data, isPending, isSuccess, isError, error } = useRecordRoomTagAccess(recordRoomTagAccessVars);

const { data, isPending, isSuccess, isError, error } = useJoinChatroom(joinChatroomVars);

const { data, isPending, isSuccess, isError, error } = useIncrementRoomGlobalStat(incrementRoomGlobalStatVars);

const { data, isPending, isSuccess, isError, error } = useRefreshRoomGlobalPeopleStat(refreshRoomGlobalPeopleStatVars);

const { data, isPending, isSuccess, isError, error } = useReconcileRoomGlobalStats();

const { data, isPending, isSuccess, isError, error } = useLeaveChatroom(leaveChatroomVars);

```

Here's an example from a different generated SDK:

```ts
import { useListAllMovies } from '@dataconnect/generated/react';

function MyComponent() {
  const { isLoading, data, error } = useListAllMovies();
  if(isLoading) {
    return <div>Loading...</div>
  }
  if(error) {
    return <div> An Error Occurred: {error} </div>
  }
}

// App.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MyComponent from './my-component';

function App() {
  const queryClient = new QueryClient();
  return <QueryClientProvider client={queryClient}>
    <MyComponent />
  </QueryClientProvider>
}
```



## Advanced Usage
If a user is not using a supported framework, they can use the generated SDK directly.

Here's an example of how to use it with the first 5 operations:

```js
import { createUser, createChatroom, createTaggedRoom, refreshRoomTagMembers, recordRoomTagAccess, joinChatroom, incrementRoomGlobalStat, refreshRoomGlobalPeopleStat, reconcileRoomGlobalStats, leaveChatroom } from '@kismoportal-dataconnect/generated';


// Operation CreateUser:  For variables, look at type CreateUserVars in ../index.d.ts
const { data } = await CreateUser(dataConnect, createUserVars);

// Operation CreateChatroom:  For variables, look at type CreateChatroomVars in ../index.d.ts
const { data } = await CreateChatroom(dataConnect, createChatroomVars);

// Operation CreateTaggedRoom:  For variables, look at type CreateTaggedRoomVars in ../index.d.ts
const { data } = await CreateTaggedRoom(dataConnect, createTaggedRoomVars);

// Operation RefreshRoomTagMembers:  For variables, look at type RefreshRoomTagMembersVars in ../index.d.ts
const { data } = await RefreshRoomTagMembers(dataConnect, refreshRoomTagMembersVars);

// Operation RecordRoomTagAccess:  For variables, look at type RecordRoomTagAccessVars in ../index.d.ts
const { data } = await RecordRoomTagAccess(dataConnect, recordRoomTagAccessVars);

// Operation JoinChatroom:  For variables, look at type JoinChatroomVars in ../index.d.ts
const { data } = await JoinChatroom(dataConnect, joinChatroomVars);

// Operation IncrementRoomGlobalStat:  For variables, look at type IncrementRoomGlobalStatVars in ../index.d.ts
const { data } = await IncrementRoomGlobalStat(dataConnect, incrementRoomGlobalStatVars);

// Operation RefreshRoomGlobalPeopleStat:  For variables, look at type RefreshRoomGlobalPeopleStatVars in ../index.d.ts
const { data } = await RefreshRoomGlobalPeopleStat(dataConnect, refreshRoomGlobalPeopleStatVars);

// Operation ReconcileRoomGlobalStats: 
const { data } = await ReconcileRoomGlobalStats(dataConnect);

// Operation LeaveChatroom:  For variables, look at type LeaveChatroomVars in ../index.d.ts
const { data } = await LeaveChatroom(dataConnect, leaveChatroomVars);


```