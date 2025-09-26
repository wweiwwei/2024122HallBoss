import PowerBarForIcon from "../../Components/UI/Employee/PowerBarForIcon";
import GameDataManager from "../../DataManager/GameDataManager";
import { message } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import Loader from "../../Utils/Loader";
import { RaceEmployeeExp } from "../Data/RaceEmployeeManager";
import RaceEventName from "../Event/RaceEventName";

const { ccclass, property, menu } = cc._decorator;
@ccclass
export default class RaceSelectIconItem extends BaseComp {
    @property(cc.Sprite) iconSp: cc.Sprite = null;
    @property(cc.Sprite) frameSp: cc.Sprite = null;
    @property(cc.Sprite) quality: cc.Sprite = null;
    @property(cc.Node) workingNode: cc.Node = null;
    @property(cc.Node) exploringNode: cc.Node = null;
    @property(cc.Node) powerNode: cc.Node = null;
    @property(cc.Prefab) powerBarPrefab: cc.Prefab = null;
    @property(cc.Label) LvLabel: cc.Label = null;
    @property(cc.Node) recommond: cc.Node = null;
    @property(cc.Node) weakGuide: cc.Node = null;

    private expData: RaceEmployeeExp;
    private powerBar: PowerBarForIcon;

    init(expData: RaceEmployeeExp) {
        this.expData = expData;
        let tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(expData.getId());
        this.frameSp.spriteFrame = GlobalResource.getEmployeeFrame(expData.getId());
        this.quality.spriteFrame = GlobalResource.getEmployeeQualityChar(expData.getId());
        Loader.loadEmployeeIconImg(tbl.Img, (sp: cc.SpriteFrame) => {
            this.iconSp.spriteFrame = sp;
        });
        this.powerNode.removeAllChildren();
        const node = cc.instantiate(this.powerBarPrefab);
        this.powerNode.addChild(node);
        this.powerBar = node.getComponent(PowerBarForIcon);
        this.refPower();
        this.LvLabel.string = (expData.level + 1).toString();
    }

    getExpData() {
        return this.expData;
    }

    @message(RaceEventName.refEmployeePower)
    refPower() {
        if (this.expData) {
            const powerData = this.expData.getPower();
            this.powerBar.init(powerData.currentPower, powerData.maxPower);
        }
    }
    setState(bshow = true, stateStr?: string) {
        this.workingNode.active = bshow;
    }

    setRecommend(active = true) {
        this.recommond.active = active;
    }
    setWeakGuide(bshow: boolean) {
        this.weakGuide.active = bshow
    }
}