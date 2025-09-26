import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import NetworkManager from "../../Scripts/DataManager/NetworkManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import SDKManager, { PLATFORM } from "../../Scripts/DataManager/SDKManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import Global from "../../Scripts/Utils/Global";

const { ccclass, property } = cc._decorator;

@ccclass
export default class RenameWindow extends BaseWindow {
    @property(cc.EditBox) editBoxLabel: cc.EditBox = null;
    @property(cc.Label) subDiamond: cc.Label = null;
    private func: Function
    private canClick = true;
    onShown(args?: any[]) {
        this.subDiamond.string = PropertyManager.s_instance.get("PersonalData").isFirst ? "首次免费" : `${GameDef.EmployeeConst.costReNameDiamond}`;
        this.editBoxLabel.maxLength = 6;
        if (GameDef.SystemInclude.serverCode == "loongcheer") {
            this.editBoxLabel.maxLength = 16;
        };
        if (SDKManager.s_instance._platform === PLATFORM.BYTEDANCE_GAME) {
            this.canClick = false;
            this.func = (obj: { value: string }) => {
                this.editBoxLabel.string = obj.value
                this.canClick = true
            }
            //@ts-ignore
            tt.onKeyboardComplete(this.func)
        }
    }

    releaseOnDestroy(): void {
        if (SDKManager.s_instance._platform === PLATFORM.BYTEDANCE_GAME) {
            //@ts-ignore
            tt.offKeyboardComplete(this.func)
        }
    }


    onHide() {

    }

    @CLICKLOCK(1)
    changeNameHandle() {
        if (!this.canClick) return
        if (SDKManager.s_instance._platform === PLATFORM.BYTEDANCE_GAME) {
            this.canClick = false
        }
        if (SDKManager.s_instance._platform == PLATFORM.YOUYI_WECHAT || SDKManager.s_instance._platform == PLATFORM.WANXIN_WECHAT) {
            HandsomeMiniGameSDK.MsgSecCheck(this.editBoxLabel.string, () => {
                NetworkManager.post("/setPlayerName", {
                    id: GameDataManager.s_instance.getUserId(),
                    playerName: this.editBoxLabel.string,
                }, (e) => {
                    if (e.data) {
                        switch (e.data.errCode) {
                            case 0:
                                // 改名成功
                                if (PropertyManager.s_instance.get("PersonalData").isFirst || PlayerManager.s_instance.subDiamond(GameDef.EmployeeConst.costReNameDiamond)) {
                                    let type = PropertyManager.s_instance.get("PersonalData");
                                    type.name = this.editBoxLabel.string;
                                    Global.s_instance.avatar.playerName = this.editBoxLabel.string;
                                    if (type.isFirst) type.isFirst = false;
                                    PropertyManager.s_instance.set("PersonalData", type);
                                    Dispatcher.dispatchEvent(EventName.Presonal);
                                    this.onCloseBtnClicked(null, "RenameWindow");
                                }
                                break;
                            case 3001:
                                //敏感词提示
                                WindowHelper.s_instance.openWnd("Message", () => {

                                }, [MultilingualAllCode.GameDef.ErrorTips_5])
                                break;
                            case 3002:
                                WindowHelper.s_instance.openWnd("Message", () => {

                                }, [MultilingualAllCode.GameDef.ErrorTips_6])
                                // 重名提示
                                break;
                        }
                    }
                })
            }, () => {
                //敏感词提示
                WindowHelper.s_instance.openWnd("Message", () => {

                }, [MultilingualAllCode.GameDef.ErrorTips_5])
            })

        } else {
            NetworkManager.post("/setPlayerName", {
                id: GameDataManager.s_instance.getUserId(),
                playerName: this.editBoxLabel.string,
            }, (e) => {
                if (e.data) {
                    switch (e.data.errCode) {
                        case 0:
                            // 改名成功
                            if (PropertyManager.s_instance.get("PersonalData").isFirst || PlayerManager.s_instance.subDiamond(GameDef.EmployeeConst.costReNameDiamond)) {
                                let type = PropertyManager.s_instance.get("PersonalData");
                                type.name = this.editBoxLabel.string;
                                if (type.isFirst) type.isFirst = false;
                                PropertyManager.s_instance.set("PersonalData", type);
                                Global.s_instance.avatar.playerName = this.editBoxLabel.string;
                                Dispatcher.dispatchEvent(EventName.Presonal);
                                this.onCloseBtnClicked(null, "RenameWindow");
                            }
                            break;
                        case 3001:
                            //敏感词提示
                            WindowHelper.s_instance.openWnd("Message", () => {

                            }, [MultilingualAllCode.GameDef.ErrorTips_5])
                            break;
                        case 3002:
                            WindowHelper.s_instance.openWnd("Message", () => {

                            }, [MultilingualAllCode.GameDef.ErrorTips_6])
                            // 重名提示
                            break;
                    }
                }
            })
        }
    }

}
