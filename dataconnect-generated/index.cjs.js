const { queryRef, executeQuery, validateArgsWithOptions, mutationRef, executeMutation, validateArgs } = require('firebase/data-connect');

const NotificationType = {
  SYSTEM_CHATROOM_CREATED: "SYSTEM_CHATROOM_CREATED",
  SYSTEM_CHATROOM_JOINED: "SYSTEM_CHATROOM_JOINED",
  USER_MESSAGE_RECEIVED: "USER_MESSAGE_RECEIVED",
  USER_FRIEND_REQUEST_SENT: "USER_FRIEND_REQUEST_SENT",
  USER_FRIEND_REQUEST_ACCEPTED: "USER_FRIEND_REQUEST_ACCEPTED",
  USER_JOIN_GAME_INVITE: "USER_JOIN_GAME_INVITE",
  USER_JOIN_GAME_ACCEPTED: "USER_JOIN_GAME_ACCEPTED",
  USER_SPECTATE_GAME_INVITE: "USER_SPECTATE_GAME_INVITE",
  USER_SPECTATE_GAME_ACCEPTED: "USER_SPECTATE_GAME_ACCEPTED",
}
exports.NotificationType = NotificationType;

const connectorConfig = {
  connector: 'kismo-connector',
  service: 'kismo-app-sql-service',
  location: 'europe-west3'
};
exports.connectorConfig = connectorConfig;

const createUserRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CreateUser', inputVars);
}
createUserRef.operationName = 'CreateUser';
exports.createUserRef = createUserRef;

exports.createUser = function createUser(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(createUserRef(dcInstance, inputVars));
}
;

const createChatroomRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CreateChatroom', inputVars);
}
createChatroomRef.operationName = 'CreateChatroom';
exports.createChatroomRef = createChatroomRef;

exports.createChatroom = function createChatroom(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(createChatroomRef(dcInstance, inputVars));
}
;

const createTaggedRoomRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CreateTaggedRoom', inputVars);
}
createTaggedRoomRef.operationName = 'CreateTaggedRoom';
exports.createTaggedRoomRef = createTaggedRoomRef;

exports.createTaggedRoom = function createTaggedRoom(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(createTaggedRoomRef(dcInstance, inputVars));
}
;

const refreshRoomTagMembersRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RefreshRoomTagMembers', inputVars);
}
refreshRoomTagMembersRef.operationName = 'RefreshRoomTagMembers';
exports.refreshRoomTagMembersRef = refreshRoomTagMembersRef;

exports.refreshRoomTagMembers = function refreshRoomTagMembers(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(refreshRoomTagMembersRef(dcInstance, inputVars));
}
;

const recordRoomTagAccessRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RecordRoomTagAccess', inputVars);
}
recordRoomTagAccessRef.operationName = 'RecordRoomTagAccess';
exports.recordRoomTagAccessRef = recordRoomTagAccessRef;

exports.recordRoomTagAccess = function recordRoomTagAccess(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(recordRoomTagAccessRef(dcInstance, inputVars));
}
;

const joinChatroomRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'JoinChatroom', inputVars);
}
joinChatroomRef.operationName = 'JoinChatroom';
exports.joinChatroomRef = joinChatroomRef;

exports.joinChatroom = function joinChatroom(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(joinChatroomRef(dcInstance, inputVars));
}
;

const incrementRoomGlobalStatRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'IncrementRoomGlobalStat', inputVars);
}
incrementRoomGlobalStatRef.operationName = 'IncrementRoomGlobalStat';
exports.incrementRoomGlobalStatRef = incrementRoomGlobalStatRef;

exports.incrementRoomGlobalStat = function incrementRoomGlobalStat(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(incrementRoomGlobalStatRef(dcInstance, inputVars));
}
;

const refreshRoomGlobalPeopleStatRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RefreshRoomGlobalPeopleStat', inputVars);
}
refreshRoomGlobalPeopleStatRef.operationName = 'RefreshRoomGlobalPeopleStat';
exports.refreshRoomGlobalPeopleStatRef = refreshRoomGlobalPeopleStatRef;

exports.refreshRoomGlobalPeopleStat = function refreshRoomGlobalPeopleStat(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(refreshRoomGlobalPeopleStatRef(dcInstance, inputVars));
}
;

const reconcileRoomGlobalStatsRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'ReconcileRoomGlobalStats');
}
reconcileRoomGlobalStatsRef.operationName = 'ReconcileRoomGlobalStats';
exports.reconcileRoomGlobalStatsRef = reconcileRoomGlobalStatsRef;

exports.reconcileRoomGlobalStats = function reconcileRoomGlobalStats(dc) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dc, undefined);
  return executeMutation(reconcileRoomGlobalStatsRef(dcInstance, inputVars));
}
;

const leaveChatroomRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'LeaveChatroom', inputVars);
}
leaveChatroomRef.operationName = 'LeaveChatroom';
exports.leaveChatroomRef = leaveChatroomRef;

exports.leaveChatroom = function leaveChatroom(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(leaveChatroomRef(dcInstance, inputVars));
}
;

const sendMessageRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'SendMessage', inputVars);
}
sendMessageRef.operationName = 'SendMessage';
exports.sendMessageRef = sendMessageRef;

exports.sendMessage = function sendMessage(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(sendMessageRef(dcInstance, inputVars));
}
;

const updateStatusRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpdateStatus', inputVars);
}
updateStatusRef.operationName = 'UpdateStatus';
exports.updateStatusRef = updateStatusRef;

exports.updateStatus = function updateStatus(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(updateStatusRef(dcInstance, inputVars));
}
;

const updateUserImageRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpdateUserImage', inputVars);
}
updateUserImageRef.operationName = 'UpdateUserImage';
exports.updateUserImageRef = updateUserImageRef;

exports.updateUserImage = function updateUserImage(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(updateUserImageRef(dcInstance, inputVars));
}
;

const updateUserNameRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpdateUserName', inputVars);
}
updateUserNameRef.operationName = 'UpdateUserName';
exports.updateUserNameRef = updateUserNameRef;

exports.updateUserName = function updateUserName(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(updateUserNameRef(dcInstance, inputVars));
}
;

const upsertFriendWithRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpsertFriendWith', inputVars);
}
upsertFriendWithRef.operationName = 'UpsertFriendWith';
exports.upsertFriendWithRef = upsertFriendWithRef;

exports.upsertFriendWith = function upsertFriendWith(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(upsertFriendWithRef(dcInstance, inputVars));
}
;

const sendFriendWithRequestRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'SendFriendWithRequest', inputVars);
}
sendFriendWithRequestRef.operationName = 'SendFriendWithRequest';
exports.sendFriendWithRequestRef = sendFriendWithRequestRef;

exports.sendFriendWithRequest = function sendFriendWithRequest(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(sendFriendWithRequestRef(dcInstance, inputVars));
}
;

const acceptFriendWithRequestRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AcceptFriendWithRequest', inputVars);
}
acceptFriendWithRequestRef.operationName = 'AcceptFriendWithRequest';
exports.acceptFriendWithRequestRef = acceptFriendWithRequestRef;

exports.acceptFriendWithRequest = function acceptFriendWithRequest(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(acceptFriendWithRequestRef(dcInstance, inputVars));
}
;

const acceptFriendWithRequestBidirectionalRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AcceptFriendWithRequestBidirectional', inputVars);
}
acceptFriendWithRequestBidirectionalRef.operationName = 'AcceptFriendWithRequestBidirectional';
exports.acceptFriendWithRequestBidirectionalRef = acceptFriendWithRequestBidirectionalRef;

exports.acceptFriendWithRequestBidirectional = function acceptFriendWithRequestBidirectional(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(acceptFriendWithRequestBidirectionalRef(dcInstance, inputVars));
}
;

const rejectFriendWithRequestBidirectionalRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RejectFriendWithRequestBidirectional', inputVars);
}
rejectFriendWithRequestBidirectionalRef.operationName = 'RejectFriendWithRequestBidirectional';
exports.rejectFriendWithRequestBidirectionalRef = rejectFriendWithRequestBidirectionalRef;

exports.rejectFriendWithRequestBidirectional = function rejectFriendWithRequestBidirectional(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(rejectFriendWithRequestBidirectionalRef(dcInstance, inputVars));
}
;

const deleteFriendWithRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'DeleteFriendWith', inputVars);
}
deleteFriendWithRef.operationName = 'DeleteFriendWith';
exports.deleteFriendWithRef = deleteFriendWithRef;

exports.deleteFriendWith = function deleteFriendWith(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(deleteFriendWithRef(dcInstance, inputVars));
}
;

const updateChatroomDetailsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpdateChatroomDetails', inputVars);
}
updateChatroomDetailsRef.operationName = 'UpdateChatroomDetails';
exports.updateChatroomDetailsRef = updateChatroomDetailsRef;

exports.updateChatroomDetails = function updateChatroomDetails(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(updateChatroomDetailsRef(dcInstance, inputVars));
}
;

const upsertChatroomStatRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpsertChatroomStat', inputVars);
}
upsertChatroomStatRef.operationName = 'UpsertChatroomStat';
exports.upsertChatroomStatRef = upsertChatroomStatRef;

exports.upsertChatroomStat = function upsertChatroomStat(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(upsertChatroomStatRef(dcInstance, inputVars));
}
;

const updateCityNameRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpdateCityName', inputVars);
}
updateCityNameRef.operationName = 'UpdateCityName';
exports.updateCityNameRef = updateCityNameRef;

exports.updateCityName = function updateCityName(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(updateCityNameRef(dcInstance, inputVars));
}
;

const deleteChatroomStatRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'DeleteChatroomStat', inputVars);
}
deleteChatroomStatRef.operationName = 'DeleteChatroomStat';
exports.deleteChatroomStatRef = deleteChatroomStatRef;

exports.deleteChatroomStat = function deleteChatroomStat(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(deleteChatroomStatRef(dcInstance, inputVars));
}
;

const updateStatValueRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpdateStatValue', inputVars);
}
updateStatValueRef.operationName = 'UpdateStatValue';
exports.updateStatValueRef = updateStatValueRef;

exports.updateStatValue = function updateStatValue(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(updateStatValueRef(dcInstance, inputVars));
}
;

const upsertCityGlobalStatRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpsertCityGlobalStat', inputVars);
}
upsertCityGlobalStatRef.operationName = 'UpsertCityGlobalStat';
exports.upsertCityGlobalStatRef = upsertCityGlobalStatRef;

exports.upsertCityGlobalStat = function upsertCityGlobalStat(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(upsertCityGlobalStatRef(dcInstance, inputVars));
}
;

const openChatroomSessionRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'OpenChatroomSession', inputVars);
}
openChatroomSessionRef.operationName = 'OpenChatroomSession';
exports.openChatroomSessionRef = openChatroomSessionRef;

exports.openChatroomSession = function openChatroomSession(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(openChatroomSessionRef(dcInstance, inputVars));
}
;

const closeChatroomSessionRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CloseChatroomSession', inputVars);
}
closeChatroomSessionRef.operationName = 'CloseChatroomSession';
exports.closeChatroomSessionRef = closeChatroomSessionRef;

exports.closeChatroomSession = function closeChatroomSession(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(closeChatroomSessionRef(dcInstance, inputVars));
}
;

const heartbeatChatroomSessionRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'HeartbeatChatroomSession', inputVars);
}
heartbeatChatroomSessionRef.operationName = 'HeartbeatChatroomSession';
exports.heartbeatChatroomSessionRef = heartbeatChatroomSessionRef;

exports.heartbeatChatroomSession = function heartbeatChatroomSession(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(heartbeatChatroomSessionRef(dcInstance, inputVars));
}
;

const recordChatroomVisitRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RecordChatroomVisit', inputVars);
}
recordChatroomVisitRef.operationName = 'RecordChatroomVisit';
exports.recordChatroomVisitRef = recordChatroomVisitRef;

exports.recordChatroomVisit = function recordChatroomVisit(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(recordChatroomVisitRef(dcInstance, inputVars));
}
;

const trimOldVisitsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'TrimOldVisits', inputVars);
}
trimOldVisitsRef.operationName = 'TrimOldVisits';
exports.trimOldVisitsRef = trimOldVisitsRef;

exports.trimOldVisits = function trimOldVisits(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(trimOldVisitsRef(dcInstance, inputVars));
}
;

const createNotificationRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CreateNotification', inputVars);
}
createNotificationRef.operationName = 'CreateNotification';
exports.createNotificationRef = createNotificationRef;

exports.createNotification = function createNotification(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(createNotificationRef(dcInstance, inputVars));
}
;

const markNotificationReadRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'MarkNotificationRead', inputVars);
}
markNotificationReadRef.operationName = 'MarkNotificationRead';
exports.markNotificationReadRef = markNotificationReadRef;

exports.markNotificationRead = function markNotificationRead(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(markNotificationReadRef(dcInstance, inputVars));
}
;

const markAllNotificationsReadRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'MarkAllNotificationsRead', inputVars);
}
markAllNotificationsReadRef.operationName = 'MarkAllNotificationsRead';
exports.markAllNotificationsReadRef = markAllNotificationsReadRef;

exports.markAllNotificationsRead = function markAllNotificationsRead(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(markAllNotificationsReadRef(dcInstance, inputVars));
}
;

const initializeChatroomStatsDefaultsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'InitializeChatroomStatsDefaults', inputVars);
}
initializeChatroomStatsDefaultsRef.operationName = 'InitializeChatroomStatsDefaults';
exports.initializeChatroomStatsDefaultsRef = initializeChatroomStatsDefaultsRef;

exports.initializeChatroomStatsDefaults = function initializeChatroomStatsDefaults(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(initializeChatroomStatsDefaultsRef(dcInstance, inputVars));
}
;

const incrementChatroomStatRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'IncrementChatroomStat', inputVars);
}
incrementChatroomStatRef.operationName = 'IncrementChatroomStat';
exports.incrementChatroomStatRef = incrementChatroomStatRef;

exports.incrementChatroomStat = function incrementChatroomStat(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(incrementChatroomStatRef(dcInstance, inputVars));
}
;

const createPlayroomSessionRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CreatePlayroomSession', inputVars);
}
createPlayroomSessionRef.operationName = 'CreatePlayroomSession';
exports.createPlayroomSessionRef = createPlayroomSessionRef;

exports.createPlayroomSession = function createPlayroomSession(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(createPlayroomSessionRef(dcInstance, inputVars));
}
;

const updatePlayroomSessionDetailsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpdatePlayroomSessionDetails', inputVars);
}
updatePlayroomSessionDetailsRef.operationName = 'UpdatePlayroomSessionDetails';
exports.updatePlayroomSessionDetailsRef = updatePlayroomSessionDetailsRef;

exports.updatePlayroomSessionDetails = function updatePlayroomSessionDetails(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(updatePlayroomSessionDetailsRef(dcInstance, inputVars));
}
;

const createPlayroomSpectatorInviteRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CreatePlayroomSpectatorInvite', inputVars);
}
createPlayroomSpectatorInviteRef.operationName = 'CreatePlayroomSpectatorInvite';
exports.createPlayroomSpectatorInviteRef = createPlayroomSpectatorInviteRef;

exports.createPlayroomSpectatorInvite = function createPlayroomSpectatorInvite(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(createPlayroomSpectatorInviteRef(dcInstance, inputVars));
}
;

const updatePlayroomInvitedUserJoinedAtRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpdatePlayroomInvitedUserJoinedAt', inputVars);
}
updatePlayroomInvitedUserJoinedAtRef.operationName = 'UpdatePlayroomInvitedUserJoinedAt';
exports.updatePlayroomInvitedUserJoinedAtRef = updatePlayroomInvitedUserJoinedAtRef;

exports.updatePlayroomInvitedUserJoinedAt = function updatePlayroomInvitedUserJoinedAt(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(updatePlayroomInvitedUserJoinedAtRef(dcInstance, inputVars));
}
;

const deletePlayroomInvitedUserJoinedAtRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'DeletePlayroomInvitedUserJoinedAt', inputVars);
}
deletePlayroomInvitedUserJoinedAtRef.operationName = 'DeletePlayroomInvitedUserJoinedAt';
exports.deletePlayroomInvitedUserJoinedAtRef = deletePlayroomInvitedUserJoinedAtRef;

exports.deletePlayroomInvitedUserJoinedAt = function deletePlayroomInvitedUserJoinedAt(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(deletePlayroomInvitedUserJoinedAtRef(dcInstance, inputVars));
}
;

const updatePlayroomCreatorUserHeartbeatRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpdatePlayroomCreatorUserHeartbeat', inputVars);
}
updatePlayroomCreatorUserHeartbeatRef.operationName = 'UpdatePlayroomCreatorUserHeartbeat';
exports.updatePlayroomCreatorUserHeartbeatRef = updatePlayroomCreatorUserHeartbeatRef;

exports.updatePlayroomCreatorUserHeartbeat = function updatePlayroomCreatorUserHeartbeat(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(updatePlayroomCreatorUserHeartbeatRef(dcInstance, inputVars));
}
;

const deletePlayroomCreatorUserHeartbeatRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'DeletePlayroomCreatorUserHeartbeat', inputVars);
}
deletePlayroomCreatorUserHeartbeatRef.operationName = 'DeletePlayroomCreatorUserHeartbeat';
exports.deletePlayroomCreatorUserHeartbeatRef = deletePlayroomCreatorUserHeartbeatRef;

exports.deletePlayroomCreatorUserHeartbeat = function deletePlayroomCreatorUserHeartbeat(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(deletePlayroomCreatorUserHeartbeatRef(dcInstance, inputVars));
}
;

const updatePlayroomInvitedUserHeartbeatRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpdatePlayroomInvitedUserHeartbeat', inputVars);
}
updatePlayroomInvitedUserHeartbeatRef.operationName = 'UpdatePlayroomInvitedUserHeartbeat';
exports.updatePlayroomInvitedUserHeartbeatRef = updatePlayroomInvitedUserHeartbeatRef;

exports.updatePlayroomInvitedUserHeartbeat = function updatePlayroomInvitedUserHeartbeat(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(updatePlayroomInvitedUserHeartbeatRef(dcInstance, inputVars));
}
;

const deletePlayroomInvitedUserHeartbeatRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'DeletePlayroomInvitedUserHeartbeat', inputVars);
}
deletePlayroomInvitedUserHeartbeatRef.operationName = 'DeletePlayroomInvitedUserHeartbeat';
exports.deletePlayroomInvitedUserHeartbeatRef = deletePlayroomInvitedUserHeartbeatRef;

exports.deletePlayroomInvitedUserHeartbeat = function deletePlayroomInvitedUserHeartbeat(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(deletePlayroomInvitedUserHeartbeatRef(dcInstance, inputVars));
}
;

const updatePlayroomSpectatorsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpdatePlayroomSpectators', inputVars);
}
updatePlayroomSpectatorsRef.operationName = 'UpdatePlayroomSpectators';
exports.updatePlayroomSpectatorsRef = updatePlayroomSpectatorsRef;

exports.updatePlayroomSpectators = function updatePlayroomSpectators(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(updatePlayroomSpectatorsRef(dcInstance, inputVars));
}
;

const deletePlayroomSpectatorsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'DeletePlayroomSpectators', inputVars);
}
deletePlayroomSpectatorsRef.operationName = 'DeletePlayroomSpectators';
exports.deletePlayroomSpectatorsRef = deletePlayroomSpectatorsRef;

exports.deletePlayroomSpectators = function deletePlayroomSpectators(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(deletePlayroomSpectatorsRef(dcInstance, inputVars));
}
;

const updatePlayroomSpectatorsJoinedRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpdatePlayroomSpectatorsJoined', inputVars);
}
updatePlayroomSpectatorsJoinedRef.operationName = 'UpdatePlayroomSpectatorsJoined';
exports.updatePlayroomSpectatorsJoinedRef = updatePlayroomSpectatorsJoinedRef;

exports.updatePlayroomSpectatorsJoined = function updatePlayroomSpectatorsJoined(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(updatePlayroomSpectatorsJoinedRef(dcInstance, inputVars));
}
;

const deletePlayroomSpectatorsJoinedRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'DeletePlayroomSpectatorsJoined', inputVars);
}
deletePlayroomSpectatorsJoinedRef.operationName = 'DeletePlayroomSpectatorsJoined';
exports.deletePlayroomSpectatorsJoinedRef = deletePlayroomSpectatorsJoinedRef;

exports.deletePlayroomSpectatorsJoined = function deletePlayroomSpectatorsJoined(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(deletePlayroomSpectatorsJoinedRef(dcInstance, inputVars));
}
;

const closePlayroomSessionRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'ClosePlayroomSession', inputVars);
}
closePlayroomSessionRef.operationName = 'ClosePlayroomSession';
exports.closePlayroomSessionRef = closePlayroomSessionRef;

exports.closePlayroomSession = function closePlayroomSession(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(closePlayroomSessionRef(dcInstance, inputVars));
}
;

const deletePlayroomSessionRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'DeletePlayroomSession', inputVars);
}
deletePlayroomSessionRef.operationName = 'DeletePlayroomSession';
exports.deletePlayroomSessionRef = deletePlayroomSessionRef;

exports.deletePlayroomSession = function deletePlayroomSession(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(deletePlayroomSessionRef(dcInstance, inputVars));
}
;

const ensureGameCatalogEntryRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'EnsureGameCatalogEntry', inputVars);
}
ensureGameCatalogEntryRef.operationName = 'EnsureGameCatalogEntry';
exports.ensureGameCatalogEntryRef = ensureGameCatalogEntryRef;

exports.ensureGameCatalogEntry = function ensureGameCatalogEntry(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(ensureGameCatalogEntryRef(dcInstance, inputVars));
}
;

const createGameMatchRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CreateGameMatch', inputVars);
}
createGameMatchRef.operationName = 'CreateGameMatch';
exports.createGameMatchRef = createGameMatchRef;

exports.createGameMatch = function createGameMatch(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(createGameMatchRef(dcInstance, inputVars));
}
;

const recordGameMatchPlayerRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RecordGameMatchPlayer', inputVars);
}
recordGameMatchPlayerRef.operationName = 'RecordGameMatchPlayer';
exports.recordGameMatchPlayerRef = recordGameMatchPlayerRef;

exports.recordGameMatchPlayer = function recordGameMatchPlayer(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(recordGameMatchPlayerRef(dcInstance, inputVars));
}
;

const startGameMatchRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'StartGameMatch', inputVars);
}
startGameMatchRef.operationName = 'StartGameMatch';
exports.startGameMatchRef = startGameMatchRef;

exports.startGameMatch = function startGameMatch(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(startGameMatchRef(dcInstance, inputVars));
}
;

const finishGameMatchRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'FinishGameMatch', inputVars);
}
finishGameMatchRef.operationName = 'FinishGameMatch';
exports.finishGameMatchRef = finishGameMatchRef;

exports.finishGameMatch = function finishGameMatch(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(finishGameMatchRef(dcInstance, inputVars));
}
;

const abandonGameMatchRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AbandonGameMatch', inputVars);
}
abandonGameMatchRef.operationName = 'AbandonGameMatch';
exports.abandonGameMatchRef = abandonGameMatchRef;

exports.abandonGameMatch = function abandonGameMatch(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(abandonGameMatchRef(dcInstance, inputVars));
}
;

const getUserRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetUser', inputVars);
}
getUserRef.operationName = 'GetUser';
exports.getUserRef = getUserRef;

exports.getUser = function getUser(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getUserRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getOnlinePlayersRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetOnlinePlayers');
}
getOnlinePlayersRef.operationName = 'GetOnlinePlayers';
exports.getOnlinePlayersRef = getOnlinePlayersRef;

exports.getOnlinePlayers = function getOnlinePlayers(dcOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(getOnlinePlayersRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getRoomGlobalStatsRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetRoomGlobalStats');
}
getRoomGlobalStatsRef.operationName = 'GetRoomGlobalStats';
exports.getRoomGlobalStatsRef = getRoomGlobalStatsRef;

exports.getRoomGlobalStats = function getRoomGlobalStats(dcOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(getRoomGlobalStatsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listRoomTagsByPrefixRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListRoomTagsByPrefix', inputVars);
}
listRoomTagsByPrefixRef.operationName = 'ListRoomTagsByPrefix';
exports.listRoomTagsByPrefixRef = listRoomTagsByPrefixRef;

exports.listRoomTagsByPrefix = function listRoomTagsByPrefix(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listRoomTagsByPrefixRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const searchRoomTagsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'SearchRoomTags', inputVars);
}
searchRoomTagsRef.operationName = 'SearchRoomTags';
exports.searchRoomTagsRef = searchRoomTagsRef;

exports.searchRoomTags = function searchRoomTags(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(searchRoomTagsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listPublicInterestRoomsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListPublicInterestRooms', inputVars);
}
listPublicInterestRoomsRef.operationName = 'ListPublicInterestRooms';
exports.listPublicInterestRoomsRef = listPublicInterestRoomsRef;

exports.listPublicInterestRooms = function listPublicInterestRooms(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listPublicInterestRoomsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listPublicInterestRoomsByTagRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListPublicInterestRoomsByTag', inputVars);
}
listPublicInterestRoomsByTagRef.operationName = 'ListPublicInterestRoomsByTag';
exports.listPublicInterestRoomsByTagRef = listPublicInterestRoomsByTagRef;

exports.listPublicInterestRoomsByTag = function listPublicInterestRoomsByTag(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listPublicInterestRoomsByTagRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listPublicChatroomsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListPublicChatrooms', inputVars);
}
listPublicChatroomsRef.operationName = 'ListPublicChatrooms';
exports.listPublicChatroomsRef = listPublicChatroomsRef;

exports.listPublicChatrooms = function listPublicChatrooms(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(listPublicChatroomsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listCityPublicChatroomsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListCityPublicChatrooms', inputVars);
}
listCityPublicChatroomsRef.operationName = 'ListCityPublicChatrooms';
exports.listCityPublicChatroomsRef = listCityPublicChatroomsRef;

exports.listCityPublicChatrooms = function listCityPublicChatrooms(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(listCityPublicChatroomsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getChatroomMessagesRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetChatroomMessages', inputVars);
}
getChatroomMessagesRef.operationName = 'GetChatroomMessages';
exports.getChatroomMessagesRef = getChatroomMessagesRef;

exports.getChatroomMessages = function getChatroomMessages(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getChatroomMessagesRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getUserDailyMessageCountsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetUserDailyMessageCounts', inputVars);
}
getUserDailyMessageCountsRef.operationName = 'GetUserDailyMessageCounts';
exports.getUserDailyMessageCountsRef = getUserDailyMessageCountsRef;

exports.getUserDailyMessageCounts = function getUserDailyMessageCounts(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getUserDailyMessageCountsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listChatroomsByOwnerRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListChatroomsByOwner', inputVars);
}
listChatroomsByOwnerRef.operationName = 'ListChatroomsByOwner';
exports.listChatroomsByOwnerRef = listChatroomsByOwnerRef;

exports.listChatroomsByOwner = function listChatroomsByOwner(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listChatroomsByOwnerRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listChatroomsByCityRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListChatroomsByCity', inputVars);
}
listChatroomsByCityRef.operationName = 'ListChatroomsByCity';
exports.listChatroomsByCityRef = listChatroomsByCityRef;

exports.listChatroomsByCity = function listChatroomsByCity(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listChatroomsByCityRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const searchCitiesRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'SearchCities', inputVars);
}
searchCitiesRef.operationName = 'SearchCities';
exports.searchCitiesRef = searchCitiesRef;

exports.searchCities = function searchCities(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(searchCitiesRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const isMemberRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'IsMember', inputVars);
}
isMemberRef.operationName = 'IsMember';
exports.isMemberRef = isMemberRef;

exports.isMember = function isMember(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(isMemberRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getFriendWithRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetFriendWith', inputVars);
}
getFriendWithRef.operationName = 'GetFriendWith';
exports.getFriendWithRef = getFriendWithRef;

exports.getFriendWith = function getFriendWith(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getFriendWithRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listFriendWithByUserRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListFriendWithByUser', inputVars);
}
listFriendWithByUserRef.operationName = 'ListFriendWithByUser';
exports.listFriendWithByUserRef = listFriendWithByUserRef;

exports.listFriendWithByUser = function listFriendWithByUser(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listFriendWithByUserRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listPendingFriendRequestsReceivedRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListPendingFriendRequestsReceived', inputVars);
}
listPendingFriendRequestsReceivedRef.operationName = 'ListPendingFriendRequestsReceived';
exports.listPendingFriendRequestsReceivedRef = listPendingFriendRequestsReceivedRef;

exports.listPendingFriendRequestsReceived = function listPendingFriendRequestsReceived(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listPendingFriendRequestsReceivedRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listAcceptedFriendConnectionsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListAcceptedFriendConnections', inputVars);
}
listAcceptedFriendConnectionsRef.operationName = 'ListAcceptedFriendConnections';
exports.listAcceptedFriendConnectionsRef = listAcceptedFriendConnectionsRef;

exports.listAcceptedFriendConnections = function listAcceptedFriendConnections(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listAcceptedFriendConnectionsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listMyChatroomsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListMyChatrooms', inputVars);
}
listMyChatroomsRef.operationName = 'ListMyChatrooms';
exports.listMyChatroomsRef = listMyChatroomsRef;

exports.listMyChatrooms = function listMyChatrooms(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listMyChatroomsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getCityGlobalStatsRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetCityGlobalStats');
}
getCityGlobalStatsRef.operationName = 'GetCityGlobalStats';
exports.getCityGlobalStatsRef = getCityGlobalStatsRef;

exports.getCityGlobalStats = function getCityGlobalStats(dcOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(getCityGlobalStatsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getCityGlobalStatRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetCityGlobalStat', inputVars);
}
getCityGlobalStatRef.operationName = 'GetCityGlobalStat';
exports.getCityGlobalStatRef = getCityGlobalStatRef;

exports.getCityGlobalStat = function getCityGlobalStat(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getCityGlobalStatRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getCityStatChatroomRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetCityStatChatroom', inputVars);
}
getCityStatChatroomRef.operationName = 'GetCityStatChatroom';
exports.getCityStatChatroomRef = getCityStatChatroomRef;

exports.getCityStatChatroom = function getCityStatChatroom(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getCityStatChatroomRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listActiveSessionsByUserRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListActiveSessionsByUser', inputVars);
}
listActiveSessionsByUserRef.operationName = 'ListActiveSessionsByUser';
exports.listActiveSessionsByUserRef = listActiveSessionsByUserRef;

exports.listActiveSessionsByUser = function listActiveSessionsByUser(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listActiveSessionsByUserRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listActiveSessionsGlobalRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListActiveSessionsGlobal', inputVars);
}
listActiveSessionsGlobalRef.operationName = 'ListActiveSessionsGlobal';
exports.listActiveSessionsGlobalRef = listActiveSessionsGlobalRef;

exports.listActiveSessionsGlobal = function listActiveSessionsGlobal(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(listActiveSessionsGlobalRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listRecentVisitedChatroomsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListRecentVisitedChatrooms', inputVars);
}
listRecentVisitedChatroomsRef.operationName = 'ListRecentVisitedChatrooms';
exports.listRecentVisitedChatroomsRef = listRecentVisitedChatroomsRef;

exports.listRecentVisitedChatrooms = function listRecentVisitedChatrooms(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listRecentVisitedChatroomsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listNotificationsByRecipientRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListNotificationsByRecipient', inputVars);
}
listNotificationsByRecipientRef.operationName = 'ListNotificationsByRecipient';
exports.listNotificationsByRecipientRef = listNotificationsByRecipientRef;

exports.listNotificationsByRecipient = function listNotificationsByRecipient(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listNotificationsByRecipientRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const countUnreadNotificationsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'CountUnreadNotifications', inputVars);
}
countUnreadNotificationsRef.operationName = 'CountUnreadNotifications';
exports.countUnreadNotificationsRef = countUnreadNotificationsRef;

exports.countUnreadNotifications = function countUnreadNotifications(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(countUnreadNotificationsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listChatroomStatsByChatroomIdsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListChatroomStatsByChatroomIds', inputVars);
}
listChatroomStatsByChatroomIdsRef.operationName = 'ListChatroomStatsByChatroomIds';
exports.listChatroomStatsByChatroomIdsRef = listChatroomStatsByChatroomIdsRef;

exports.listChatroomStatsByChatroomIds = function listChatroomStatsByChatroomIds(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listChatroomStatsByChatroomIdsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const fetchPlayroomCreatorTokenRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'FetchPlayroomCreatorToken', inputVars);
}
fetchPlayroomCreatorTokenRef.operationName = 'FetchPlayroomCreatorToken';
exports.fetchPlayroomCreatorTokenRef = fetchPlayroomCreatorTokenRef;

exports.fetchPlayroomCreatorToken = function fetchPlayroomCreatorToken(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(fetchPlayroomCreatorTokenRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const fetchPlayroomInvitedUserTokenRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'FetchPlayroomInvitedUserToken', inputVars);
}
fetchPlayroomInvitedUserTokenRef.operationName = 'FetchPlayroomInvitedUserToken';
exports.fetchPlayroomInvitedUserTokenRef = fetchPlayroomInvitedUserTokenRef;

exports.fetchPlayroomInvitedUserToken = function fetchPlayroomInvitedUserToken(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(fetchPlayroomInvitedUserTokenRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const fetchPlayroomParticipantTokenRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'FetchPlayroomParticipantToken', inputVars);
}
fetchPlayroomParticipantTokenRef.operationName = 'FetchPlayroomParticipantToken';
exports.fetchPlayroomParticipantTokenRef = fetchPlayroomParticipantTokenRef;

exports.fetchPlayroomParticipantToken = function fetchPlayroomParticipantToken(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(fetchPlayroomParticipantTokenRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const fetchPlayroomSpectatorTokenForUserRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'FetchPlayroomSpectatorTokenForUser', inputVars);
}
fetchPlayroomSpectatorTokenForUserRef.operationName = 'FetchPlayroomSpectatorTokenForUser';
exports.fetchPlayroomSpectatorTokenForUserRef = fetchPlayroomSpectatorTokenForUserRef;

exports.fetchPlayroomSpectatorTokenForUser = function fetchPlayroomSpectatorTokenForUser(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(fetchPlayroomSpectatorTokenForUserRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const fetchPlayroomParticipantUserIdsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'FetchPlayroomParticipantUserIds', inputVars);
}
fetchPlayroomParticipantUserIdsRef.operationName = 'FetchPlayroomParticipantUserIds';
exports.fetchPlayroomParticipantUserIdsRef = fetchPlayroomParticipantUserIdsRef;

exports.fetchPlayroomParticipantUserIds = function fetchPlayroomParticipantUserIds(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(fetchPlayroomParticipantUserIdsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const fetchPlayroomInvitedUserJoinedAtRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'FetchPlayroomInvitedUserJoinedAt', inputVars);
}
fetchPlayroomInvitedUserJoinedAtRef.operationName = 'FetchPlayroomInvitedUserJoinedAt';
exports.fetchPlayroomInvitedUserJoinedAtRef = fetchPlayroomInvitedUserJoinedAtRef;

exports.fetchPlayroomInvitedUserJoinedAt = function fetchPlayroomInvitedUserJoinedAt(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(fetchPlayroomInvitedUserJoinedAtRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const fetchPlayroomCreatorUserHeartbeatRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'FetchPlayroomCreatorUserHeartbeat', inputVars);
}
fetchPlayroomCreatorUserHeartbeatRef.operationName = 'FetchPlayroomCreatorUserHeartbeat';
exports.fetchPlayroomCreatorUserHeartbeatRef = fetchPlayroomCreatorUserHeartbeatRef;

exports.fetchPlayroomCreatorUserHeartbeat = function fetchPlayroomCreatorUserHeartbeat(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(fetchPlayroomCreatorUserHeartbeatRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const fetchPlayroomInvitedUserHeartbeatRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'FetchPlayroomInvitedUserHeartbeat', inputVars);
}
fetchPlayroomInvitedUserHeartbeatRef.operationName = 'FetchPlayroomInvitedUserHeartbeat';
exports.fetchPlayroomInvitedUserHeartbeatRef = fetchPlayroomInvitedUserHeartbeatRef;

exports.fetchPlayroomInvitedUserHeartbeat = function fetchPlayroomInvitedUserHeartbeat(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(fetchPlayroomInvitedUserHeartbeatRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const fetchPlayroomSpectatorsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'FetchPlayroomSpectators', inputVars);
}
fetchPlayroomSpectatorsRef.operationName = 'FetchPlayroomSpectators';
exports.fetchPlayroomSpectatorsRef = fetchPlayroomSpectatorsRef;

exports.fetchPlayroomSpectators = function fetchPlayroomSpectators(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(fetchPlayroomSpectatorsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const fetchPlayroomSpectatorsJoinedRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'FetchPlayroomSpectatorsJoined', inputVars);
}
fetchPlayroomSpectatorsJoinedRef.operationName = 'FetchPlayroomSpectatorsJoined';
exports.fetchPlayroomSpectatorsJoinedRef = fetchPlayroomSpectatorsJoinedRef;

exports.fetchPlayroomSpectatorsJoined = function fetchPlayroomSpectatorsJoined(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(fetchPlayroomSpectatorsJoinedRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const isUserInPlayroomSpectatorsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'IsUserInPlayroomSpectators', inputVars);
}
isUserInPlayroomSpectatorsRef.operationName = 'IsUserInPlayroomSpectators';
exports.isUserInPlayroomSpectatorsRef = isUserInPlayroomSpectatorsRef;

exports.isUserInPlayroomSpectators = function isUserInPlayroomSpectators(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(isUserInPlayroomSpectatorsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listActivePlayroomSessionsByUserAndGameRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListActivePlayroomSessionsByUserAndGame', inputVars);
}
listActivePlayroomSessionsByUserAndGameRef.operationName = 'ListActivePlayroomSessionsByUserAndGame';
exports.listActivePlayroomSessionsByUserAndGameRef = listActivePlayroomSessionsByUserAndGameRef;

exports.listActivePlayroomSessionsByUserAndGame = function listActivePlayroomSessionsByUserAndGame(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listActivePlayroomSessionsByUserAndGameRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getPlayroomSessionByPlayroomSessionIdRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetPlayroomSessionByPlayroomSessionId', inputVars);
}
getPlayroomSessionByPlayroomSessionIdRef.operationName = 'GetPlayroomSessionByPlayroomSessionId';
exports.getPlayroomSessionByPlayroomSessionIdRef = getPlayroomSessionByPlayroomSessionIdRef;

exports.getPlayroomSessionByPlayroomSessionId = function getPlayroomSessionByPlayroomSessionId(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getPlayroomSessionByPlayroomSessionIdRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getActivePlayroomSessionByPlayroomSessionIdRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetActivePlayroomSessionByPlayroomSessionId', inputVars);
}
getActivePlayroomSessionByPlayroomSessionIdRef.operationName = 'GetActivePlayroomSessionByPlayroomSessionId';
exports.getActivePlayroomSessionByPlayroomSessionIdRef = getActivePlayroomSessionByPlayroomSessionIdRef;

exports.getActivePlayroomSessionByPlayroomSessionId = function getActivePlayroomSessionByPlayroomSessionId(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getActivePlayroomSessionByPlayroomSessionIdRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listGamesWithStatsRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListGamesWithStats');
}
listGamesWithStatsRef.operationName = 'ListGamesWithStats';
exports.listGamesWithStatsRef = listGamesWithStatsRef;

exports.listGamesWithStats = function listGamesWithStats(dcOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(listGamesWithStatsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getLatestGameParticipationRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetLatestGameParticipation', inputVars);
}
getLatestGameParticipationRef.operationName = 'GetLatestGameParticipation';
exports.getLatestGameParticipationRef = getLatestGameParticipationRef;

exports.getLatestGameParticipation = function getLatestGameParticipation(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getLatestGameParticipationRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listGameLeaderboardRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListGameLeaderboard', inputVars);
}
listGameLeaderboardRef.operationName = 'ListGameLeaderboard';
exports.listGameLeaderboardRef = listGameLeaderboardRef;

exports.listGameLeaderboard = function listGameLeaderboard(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listGameLeaderboardRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listUserGameWinsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListUserGameWins', inputVars);
}
listUserGameWinsRef.operationName = 'ListUserGameWins';
exports.listUserGameWinsRef = listUserGameWinsRef;

exports.listUserGameWins = function listUserGameWins(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listUserGameWinsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getGameMatchTrackingStateRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetGameMatchTrackingState', inputVars);
}
getGameMatchTrackingStateRef.operationName = 'GetGameMatchTrackingState';
exports.getGameMatchTrackingStateRef = getGameMatchTrackingStateRef;

exports.getGameMatchTrackingState = function getGameMatchTrackingState(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getGameMatchTrackingStateRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;
