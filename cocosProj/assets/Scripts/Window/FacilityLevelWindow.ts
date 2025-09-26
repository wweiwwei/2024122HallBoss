import FacilityManager from "../../Scripts/DataManager/FacilityManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import CalculateTool from "../../Scripts/Utils/CalculateTool";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/FacilityLevelWindow")
export default class FacilityLevelWindow extends BaseWindow {
    @property(cc.Node)
    container: cc.Node = null;

    @property(cc.Node)
    item: cc.Node = null;

    @property([cc.SpriteFrame])
    itemBg: cc.SpriteFrame[] = [];

    @property([cc.SpriteFrame])
    rankBg: cc.SpriteFrame[] = [];

    @property(cc.Color)
    nameColor: cc.Color = null;

    @property(cc.Color)
    finishColor: cc.Color = null;

    onShown(args?: any[]) {
        let id = args[0];

        let tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
        let attr = FacilityManager.s_instance.getFacilityAttrTblById(id);
        let facilityLv = FacilityManager.s_instance.getFacilityLevel(id);
        let mat;
        if (tbl.Type == 0) {
            mat = GameDataManager.s_instance.getConfigPool().getMaterialTblById(tbl.Formula[0]);
        }
        if (tbl) {
            this.container.removeAllChildren();
            if (tbl.Type == 1) {
                for (let i = 0; i < tbl.Formula.length; ++i) {
                    let node = cc.instantiate(this.item);
                    this.container.addChild(node);
                    let formula = GameDataManager.s_instance.getConfigPool().getMaterialTblById(tbl.Formula[i]);
                    let descLbl = node.getChildByName("detail").getComponent(cc.Label);
                    node.getComponent(cc.Sprite).spriteFrame = this.itemBg[i % 2];
                    node.getChildByName("rankBg").getComponent(cc.Sprite).spriteFrame = this.rankBg[i == 0 ? 0 : (i % 2) + 1];
                    node.getChildByName("rankLbl").getComponent(cc.Label).string = (formula.FacilityLevel[1]).toString();

                    descLbl.string = MultilingualAllCode.GameDef.FacilityLevelDesc2;

                    let name = cc.instantiate(descLbl.node);
                    node.addChild(name);
                    name.getComponent(cc.Label).string = formula.Name;
                    name.color = this.nameColor;
                    name.anchorX = 0;
                    name.x = LangugeConfig.myLanguge == "en" ? -120 : -150;
                    if (i < facilityLv) {
                        name.color = node.getChildByName("detail").color = this.finishColor;
                    }
                }
            } else {
                for (let i = 0; i < attr.UpgradeCoin.length; ++i) {
                    let node = cc.instantiate(this.item);
                    this.container.addChild(node);

                    let descLbl = node.getChildByName("detail").getComponent(cc.Label);
                    let lv = (i + 1).toString();
                    node.getComponent(cc.Sprite).spriteFrame = this.itemBg[i % 2];
                    node.getChildByName("rankBg").getComponent(cc.Sprite).spriteFrame = this.rankBg[i == 0 ? 0 : (i % 2) + 1];
                    node.getChildByName("rankLbl").getComponent(cc.Label).string = lv;

                    if (tbl.Type == 0) {
                        descLbl.string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.FacilityLevelDesc0, [
                            mat.Name,
                            `${CalculateTool.eval(attr.Attribute[0].replace("lv", lv))}`,
                            `${CalculateTool.eval(attr.Attribute[1].replace("lv", lv))}`
                        ])
                    } else if (tbl.Type == 2) {
                        descLbl.string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.FacilityLevelDesc1, [
                            `${CalculateTool.eval(attr.Attribute[0].replace("lv", lv))}`,
                        ]);
                    }
                    if (i < facilityLv) {
                        node.getChildByName("detail").color = this.finishColor;
                    }
                }
            }
        }
    }
    onHide() {
    }

}