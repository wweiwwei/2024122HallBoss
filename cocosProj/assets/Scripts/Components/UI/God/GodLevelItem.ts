import GameDataManager from "../../../DataManager/GameDataManager";
import GodManager from "../../../DataManager/GodManager";
import KnapsackManager from "../../../DataManager/KnapsackManager";
import PlayerManager from "../../../DataManager/PlayerManager";
import { CLICKLOCK } from "../../../Framework/Decorator";
import ToastHelper from "../../../Helper/ToastHelper";
import WindowHelper from "../../../Helper/WindowHelper";
import { StatueItemTbl } from "../../../tblDataManager/StatueItemTbl";
import { StatueQualityTbl } from "../../../tblDataManager/StatueQualityTbl";
import { StatueUpLevelTbl } from "../../../tblDataManager/StatueUpLevelTbl";
import ArrayTool from "../../../Utils/ArrayTool";
import Loader from "../../../Utils/Loader";


const { ccclass, property } = cc._decorator;

@ccclass
export default class GodLevelItem extends cc.Component {
    @property(cc.SpriteFrame) MarginImgList: cc.SpriteFrame[] = [];
    @property(cc.Sprite) MarginSp: cc.Sprite = null;
    @property(cc.Label) levelLabel: cc.Label = null;
    @property(cc.Sprite) iconSp: cc.Sprite = null;
    @property(cc.Label) nameLabel: cc.Label = null;
    @property(cc.Node) jiantouNode: cc.Node = null;

    private statueItemTbl: StatueItemTbl = null;
    private statueQualityTbl: StatueQualityTbl[] = null;
    private statueUpLevelTbl: StatueUpLevelTbl = null;
    private isClick: boolean = true;
    private id: number = null;
    private level: number = null;
    private isMake: boolean = false
    init(id: number, level: number, isClick: boolean = true, isMake: boolean = false) {
        this.id = id;
        this.level = level;
        this.isClick = isClick;
        this.isMake = isMake;
        console.log("GodLevelItem:", this.level);
        this.statueItemTbl = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllStatueItemTbl()).filter(m => m.id == id)[0];
        this.statueQualityTbl = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllStatueQualityTbl());

        Loader.loadGodImg(this.statueItemTbl.Img, (img: cc.SpriteFrame) => {
            this.iconSp.spriteFrame = img;
        }, () => { });

        for (let i = this.statueQualityTbl.length - 1; i >= 0; i--) {
            let qu = this.statueQualityTbl[i];
            if (qu.level <= level) {
                this.MarginSp.spriteFrame = this.MarginImgList[qu.quality];
                break;
            }
        }

        this.levelLabel.string = `${level}`;
        if (this.isMake) {
            this.levelLabel.node.parent.active = false;
            this.nameLabel.string = `${MultilingualAllCode.GodLevelItem.text1}`;
        } else {
            this.nameLabel.string = LanguageTool.paramAppend(MultilingualAllCode.GodLevelItem.text2, [`${GodManager.s_instance.getStatueDataCount(id, level)}`]);

            // 升级判断
            if (level <= 20 && this.isClick) {
                this.statueUpLevelTbl = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllStatueUpLevelTbl()).filter(m => m.level == level)[0];

                var newItems = this.statueUpLevelTbl[`upgradeItems_1`];
                for (let i = 1; i < 4; i++) {
                    if (!this.statueUpLevelTbl[`upgradeItems_${i + 1}`].includes(NaN)) {
                        newItems = this.statueUpLevelTbl[`upgradeItems_${i + 1}`].concat(newItems);
                    }
                }
                let isUpLevel = true;
                for (let i = 0; i < newItems.length; i += 2) {
                    if (GodManager.s_instance.getStatueDataCount(id, newItems[i]) < newItems[i + 1]) {
                        isUpLevel = false;
                    }
                }


                // 判斷材料夠不狗
                if (level == 1) {
                    console.log("1级", level);

                    if (this.statueItemTbl.makeRequireItems.length >= 2) {
                        for (let i = 0; i < this.statueItemTbl.makeRequireItems.length; i += 2) {
                            if (KnapsackManager.s_instance.getGoodsById(this.statueItemTbl.makeRequireItems[i]) < this.statueItemTbl.makeRequireItems[i + 1]) {
                                console.log("1级", level);
                                this.jiantouNode.active = false;
                                return;
                            }
                        }
                    }

                    if (this.statueItemTbl.makeRequireCoin > PlayerManager.s_instance.getMoney()) {
                        this.jiantouNode.active = false;
                        return;
                    }

                    this.jiantouNode.active = true;
                } else if (isUpLevel) {
                    this.jiantouNode.active = true;
                } else {
                    this.jiantouNode.active = false;
                }

            } else {
                this.jiantouNode.active = false;
            }
        }
    }

    @CLICKLOCK(1, false)
    onClick() {
        if (this.isClick) {
            if (this.isMake || this.level == 1) {
                WindowHelper.s_instance.openWnd("CreateGodWindow", () => { }, [this.statueItemTbl]);
            } else if (this.level <= 20) {
                WindowHelper.s_instance.openWnd("GodUpDetailsWindow", () => { }, [this.id, this.level]);
            } else {
                ToastHelper.showToast(MultilingualAllCode.GodLevelItem.text3);
            }
        }
    }
}
