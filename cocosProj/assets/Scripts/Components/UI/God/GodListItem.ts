import GameDataManager from "../../../DataManager/GameDataManager";
import WindowHelper from "../../../Helper/WindowHelper";
import { StatueItemTbl } from "../../../tblDataManager/StatueItemTbl";
import { StatueQualityTbl } from "../../../tblDataManager/StatueQualityTbl";
import ArrayTool from "../../../Utils/ArrayTool";
import Loader from "../../../Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class GodListItem extends cc.Component {
    @property(cc.SpriteFrame) MarginImgList: cc.SpriteFrame[] = [];
    @property(cc.Sprite) MarginSp: cc.Sprite = null;
    @property(cc.Label) levelLabel: cc.Label = null;
    @property(cc.Sprite) iconSp: cc.Sprite = null;
    @property(cc.Label) nameLabel: cc.Label = null;
    @property(cc.Label) countLabel: cc.Label = null;

    private statueItemTbl: StatueItemTbl = null;
    private statueQualityTbl: StatueQualityTbl[] = null;
    init(id: number, level: number) {
        this.statueItemTbl = GameDataManager.s_instance.getConfigPool().getStatueItemTblById(id);
        this.statueQualityTbl = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllStatueQualityTbl());

        Loader.loadGodImg(this.statueItemTbl.Img, (img: cc.SpriteFrame) => {
            this.iconSp.spriteFrame = img;
        }, () => { });

        this.levelLabel.string = `${level}`;
        this.nameLabel.string = `${this.statueItemTbl.Name}`;

        for (let i = this.statueQualityTbl.length - 1; i >= 0; i--) {
            let qu = this.statueQualityTbl[i];
            if (qu.level <= level) {
                this.MarginSp.spriteFrame = this.MarginImgList[qu.quality];
                break;
            }
        }
        if (this.countLabel) {
            this.countLabel.node.active = false;
        }
    }

    initInKnapsack(id: number, level: number, count: number) {
        this.statueItemTbl = GameDataManager.s_instance.getConfigPool().getStatueItemTblById(id);
        this.statueQualityTbl = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllStatueQualityTbl());
        Loader.loadGodImg(this.statueItemTbl.Img, (img: cc.SpriteFrame) => {
            this.iconSp.spriteFrame = img;
        }, () => { });
        this.levelLabel.string = `${level}`;
        // this.nameLabel.string = `${this.statueItemTbl.Name}`;
        this.countLabel.string = `${count}`;
        this.nameLabel.node.active = false;
        for (let i = this.statueQualityTbl.length - 1; i >= 0; i--) {
            let qu = this.statueQualityTbl[i];
            if (qu.level <= level) {
                this.MarginSp.spriteFrame = this.MarginImgList[qu.quality];
                break;
            }
        }
        this.countLabel.node.active = true;
        this.node.on(cc.Node.EventType.TOUCH_END, () => {
            WindowHelper.s_instance.openWnd("MaterialDetail", null, [id,level]);
        })
    }


}
