interface userExtraData {
  dataType: number          //调用场景，1：创建角色。2：进入游戏。3：角色升级。
  roleID: string            //游戏角色ID
  roleName: string          //游戏角色名称
  roleLevel: string         //游戏角色等级
  serverID: number          //游戏服务器ID
  serverName: string        //游戏服务器名称
  roleCreateTime: number    //游戏角色创建时间，时间戳
  roleLevelUpTime: number   //游戏角色升级时间，时间戳
}

export class ExtraData {

  constructor(props: userExtraData) {
    const keys = Object.keys(props)
    keys.map(k => {
      this[k] = props[k]
    })
  }

  toJsonString(): string {
    return JSON.stringify(this)
  }
}
