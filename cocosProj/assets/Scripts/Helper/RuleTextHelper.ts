import GameDataManager from "../DataManager/GameDataManager";
import { RuleTextTbl } from "../tblDataManager/RuleTextTbl";
import ArrayTool from "../Utils/ArrayTool";

export default class RuleTextHelper {

    private static _instance: RuleTextHelper;

    public static get s_instance(): RuleTextHelper {
        if (!RuleTextHelper._instance) {
            RuleTextHelper._instance = new RuleTextHelper();
        }
        return RuleTextHelper._instance;
    }

    // 重要！！！此配置会自动装配，此处修改无效，请改表
    private config: Map<string, RuleTextTbl[]> = new Map()

    constructor() {
        const configTbls: RuleTextTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRuleTextTbl());
        // configTbls.forEach(tbl => {
        //     this.config[tbl.field] = tbl.config.join("\n");
        // })
        this.config = ArrayTool.groupBy(configTbls, t => t.field)
    }

    getRule(key: string): RuleTextTbl[] {
        return this.config.get(key)
    }

}