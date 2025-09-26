import GameDef from "../../Config/GameDef";

export abstract class BaseMgr {
    static Mgrs = [];
    protected id: string;
    protected localDataKey: string;
    constructor() {
        if (!GameDef.isBeginInitData) {
            throw new Error()
        }
        if (GameDef.SystemInclude.serverSettlement) {
            console.error("服务器结算版本不应该有manager初始化")
            let stack = (new Error()).stack
            console.log(stack)
        }
        BaseMgr.Mgrs.push(this);
    }
    /**
     * 初始化数据和表格
     */
    initData() { };

    /**
     * 获取数据
     */
    getData() { };

    /**
     * 存储本地信息
     */
    saveData() { };

    release() { };
}