export enum LobbyApiPaths {
    GetLobbies = '/',
    GetLobbyByCode = '/:code',
    GetLobbyAccessibility = '/accesibility/:code',
    CreateLobby = '/',
    DeleteLobby = '/:code',
    JoinLobby = '/join/:code',
    KickPlayer = '/kick/:code',
    LockLobby = '/lock/:code',
    AddVirtualPlayer = '/addVirtualPlayer',
    ChangeAiType = '/changeTypeAi',
}
