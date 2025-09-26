import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import PlayerManager from "../../../Scripts/DataManager/PlayerManager";
import { LuckySpinTbl } from "../../../Scripts/tblDataManager/LuckySpinTbl";
import Loader from "../../../Scripts/Utils/Loader";
import numToString from "../../../Scripts/Utils/numToString";

const { ccclass, property } = cc._decorator;

@ccclass
export default class WheelSurfItem extends cc.Component {
    @property(cc.Sprite) iconNode: cc.Sprite = null;
    @property(cc.Label) NameLabel: cc.Label = null;
    @property(cc.Label) NumberLabel: cc.Label = null;
    @property(cc.Node) topAward: cc.Node = null;
    init(data: LuckySpinTbl) {
        const materialTbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(data.reward[0]);
        const chestTbl = GameDataManager.s_instance.getConfigPool().getTreasureChestTblById(data.reward[0]);
        const collectionTbl = GameDataManager.s_instance.getConfigPool().getCollectionTblById(data.reward[0]);
        const FacilityTbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(data.reward[0]);
        const EmployeeTbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(data.reward[0]);
        if (data.reward[0] == 0) {
            this.NameLabel.string = MultilingualAllCode.WheelSurfItem.text1;
        } else if (data.reward[0] == 1) {
            this.NameLabel.string = MultilingualAllCode.WheelSurfItem.text2;
        } else if (data.reward[0] == 2) {
            this.NameLabel.string = MultilingualAllCode.WheelSurfItem.text3;
        } else if (materialTbl) {
            this.NameLabel.string = materialTbl.Name;
        } else if (chestTbl) {
            this.NameLabel.string = chestTbl.Name;
        } else if (collectionTbl) {
            this.NameLabel.string = collectionTbl.Name;
        } else if (FacilityTbl) {
            this.NameLabel.string = FacilityTbl.Name;
        } else if (EmployeeTbl) {
            this.NameLabel.string = EmployeeTbl.Name;
        }

        if (data.reward[0] == 30111) {
            const materialTbl = GTable.getMaterialTblById(data.reward[0]);
            Loader.loadSkinImg(materialTbl.Image, (res) => {
                console.log("res =", res)
                console.log(" this.iconNode =", this.iconNode)
                console.log(" this.iconNode.spriteFrame =", this.iconNode.spriteFrame)
                this.iconNode.spriteFrame = res;
                this.iconNode.node.scale = 0.5
            }, null)
        }
        else {
            Loader.loadCommonById(data.reward[0], (res) => {
                this.iconNode.spriteFrame = res;
                this.iconNode.node.scale = 1
            })
        }

        if (data.reward[0] == 30075) {
            this.NumberLabel.string = "";
            this.topAward.active = true;
        } else {
            if (data.reward[0] == 0) {
                let type = data.reward[1] * PlayerManager.s_instance.getLevel();
                this.NumberLabel.string = "x" + numToString.s_instance.getNumString(type);
            } else {
                this.NumberLabel.string = "x" + data.reward[1];
            }
            this.topAward.active = false;
        }
    }

}
