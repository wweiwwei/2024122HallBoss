import GameDef from "../../Scripts/Config/GameDef";
import { EmployeeExp } from "../../Scripts/DataManager/EmployeeManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import { PeakAreanaPlayerInfo } from "../../Scripts/DataManager/NetworkManager";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import BattleObject from "../../Scripts/Helper/Battle/BattleObject";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import RacePreviewIcon from "../../Scripts/Race/Components/RacePreviewIcon";
import { EmployeeTbl } from "../../Scripts/tblDataManager/EmployeeTbl";
import Loader from "../../Scripts/Utils/Loader";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/EmployeeShownWindow")
export default class EmployeeShownWindow extends BaseWindow {

    @property(sp.Skeleton) curtainSpine: sp.Skeleton = null;
    @property(cc.Label) title: cc.Label = null;
    @property(cc.Label) negotiationLabel: cc.Label = null;
    @property(cc.Sprite) icon: cc.Sprite = null;
    @property(cc.Label) staffCount: cc.Label = null;
    @property(cc.Node) itemsContainer: cc.Node = null;
    @property(cc.Label) titleName: cc.Label = null;
    @property(cc.Label) staffLimit: cc.Label = null;
    @property(cc.Prefab) itemPrefab: cc.Prefab = null;
    @property(cc.Node) itemNode: cc.Node = null;

    public offset1 = 0; //开启窗口
    public offset2 = 0.1; //跳转到战斗合上窗帘
    public offset3 = 1.65; //跳转到战斗打开窗帘
    public offset4 = 0; //关闭窗口

    public iconId: number;
    public teamName: string;
    public enemys: BattleObject[];
    public rewards: { id: number, count: number }[];
    public selectedCallback: Function;
    public normalCloseCb: Function;
    public selectLimit: number;

    private defaultUids: number[] = [];
    private employeeListMap: Map<number, EmployeeExp> = new Map();
    onShown(args?: [{ data: BattleObject[], info: PeakAreanaPlayerInfo }]) {
        console.log('玩家信息:', args[0].info)
        this.staffLimit.node.active = false
        this.showInfo(args[0].info)
        this.showEmployee(args[0].data)
    }

    onHide() {

    }
    showInfo(info: PeakAreanaPlayerInfo) {
        this.titleName.string = info.playerName;
        const tbl2: EmployeeTbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(info.playerIcon);
        Loader.loadEmployeeIconImg(tbl2.Img, (img: cc.SpriteFrame) => {
            this.icon.spriteFrame = img;
        })
        this.negotiationLabel.string = String(info.battlePoint)
    }

    normalClose() {
        this.curtainSpine.animation = "Close_Window";
        this.scheduleOnce(() => {
            SoundTool.playEffect(GameDef.SoundCloseCurtain);
        }, this.offset4);
        let node = this.node.getChildByName("Content");
        cc.tween(node)
            .to(0.16, { scale: 1.075 }, { easing: 'sineInOut' })
            .to(0.12, { scale: 0 }, { easing: 'sineInOut' })
            .call(() => { this.onHide() })
            .start();
        this.curtainSpine.setCompleteListener(() => {
            this.curtainSpine.node.active = false;
            WindowHelper.s_instance.closeWnd(WindowName.EmployeeShownWindow);
            if (this.normalCloseCb) this.normalCloseCb();
        })
    }

    showEmployee(data: BattleObject[]) {
        this.itemsContainer.children.forEach(item => {
            item.active = false
        })
        for (let idx in data) {
            let BattleObject = data[idx];
            if (!this.itemsContainer.children[idx]) {
                let node = cc.instantiate(this.itemNode)
                node.active = true
                node.parent = this.itemsContainer
            }
            let comp = this.itemsContainer.children[idx].getComponent(RacePreviewIcon)
            comp.node.active = true;
            comp.init(BattleObject)
        }
        this.staffCount.string = String(data.length)
    }
}
