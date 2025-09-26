import ReplaceHeadItem from "../../Scripts/Components/UI/ReplaceHeadItem";
import EventName from "../../Scripts/Config/EventName";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import NetworkManager from "../../Scripts/DataManager/NetworkManager";
import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { EmployeeTbl } from "../../Scripts/tblDataManager/EmployeeTbl";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import Global from "../../Scripts/Utils/Global";
import Loader from "../../Scripts/Utils/Loader";


const { ccclass, property } = cc._decorator;

@ccclass
export default class ReplaceHeadWindow extends BaseWindow {
    @property(cc.Prefab) replaceItem: cc.Prefab = null;
    @property(cc.Node) conntext: cc.Node = null;
    @property(cc.Label) nameLabel: cc.Label = null;
    @property(cc.Label) tipLabel: cc.Label = null;
    @property(cc.Sprite) iconSp: cc.Sprite = null;

    public chooseId: number = 0;
    onShown(args?: any[]) {
        if (KnapsackManager.s_instance.getGoodsById(30033) > 0) {
            let data = PropertyManager.s_instance.get("PersonalData");
            data.headArr.push(14014);
            PropertyManager.s_instance.set("PersonalData", data);
        }

        let employeeTbls: EmployeeTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEmployeeTbl());
        employeeTbls.sort((a, b) => b.Quality - a.Quality)
        employeeTbls.forEach(e => {
            let item = cc.instantiate(this.replaceItem);
            item.parent = this.conntext;
            item.getComponent(ReplaceHeadItem).init(e.id, this);
            if (Global.s_instance.avatar.playerIcon == e.id) {
                this.clickHead(e.id, item.getComponent(ReplaceHeadItem))
            }
        });
        this.chooseId = Global.s_instance.avatar.playerIcon;
        this.showFun(Global.s_instance.avatar.playerIcon);
    }

    showFun(id: number) {
        const tbl: EmployeeTbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(id);
        Loader.loadEmployeeIconImg(tbl.Img, (img: cc.SpriteFrame) => {
            this.iconSp.spriteFrame = img;
        })
        this.nameLabel.string = tbl.Name;
        this.tipLabel.string = tbl.accessPath;
    }

    closeAllChoose() {
        this.conntext.children.forEach(n => {
            n.getComponent(ReplaceHeadItem).chooseFun(false);
        })
    }

    onHide() {

    }

    clickHead(id: number, item: ReplaceHeadItem) {
        this.chooseId = id;
        this.closeAllChoose(); // 全部不选择
        item.chooseFun(true);
        this.showFun(id);
    }

    @CLICKLOCK(1)
    saveHandle() {
        console.log("test:", this.chooseId);
        if (PropertyManager.s_instance.get("PersonalData").headArr.indexOf(this.chooseId) != -1) {
            NetworkManager.post("/setPlayerIcon", {
                id: GameDataManager.s_instance.getUserId(),
                iconId: this.chooseId,
            }, (e) => {
                if (e.data) {
                    switch (e.data.errCode) {
                        case 0:
                            let type = PropertyManager.s_instance.get("PersonalData");
                            type.head = this.chooseId;
                            Global.s_instance.avatar.playerIcon = this.chooseId
                            PropertyManager.s_instance.set("PersonalData", type);
                            Dispatcher.dispatchEvent(EventName.Presonal);
                            // 修改头像成功
                            break;
                        case 4001:
                            // 修改头像失败，一般不会
                            //敏感词提示
                            WindowHelper.s_instance.openWnd("Message", () => {

                            }, [MultilingualAllCode.GameDef.ErrorTips_7])
                            break;
                    }
                }
            });
        } else {
            ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_ReplaceHead_1);
        }
    }

}
