import EventName from "../../Scripts/Config/EventName";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import MiniGameManager from "../../Scripts/DataManager/MiniGameManager";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import TodoList, { TodoKeys } from "../../Scripts/Helper/TodoList";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/AddPhoneWindow")
export default class AddPhoneWindow extends BaseWindow {


    onShown(args?: any[]) {

    }

    onHide() {

    }

    addHandle() {
        HandsomeMiniGameSDK.channelSDK.addDesktop((res) => {
            if (res) {
                ToastHelper.showToast("添加桌面成功");
                WindowHelper.s_instance.closeWnd(WindowName.AddPhoneWindow, () => {
                    WindowHelper.s_instance.openWnd("Congratulation", () => {
                        // 成功回调
                        MiniGameManager.s_instance.set("collectAwardIsGet_by", true);
                        TodoList.s_instance.Next(TodoKeys.CHARGE);
                        Dispatcher.dispatchEvent(EventName.checkUnlockUI);
                        GameDataManager.s_instance.saveToServer();
                    }, [{ reward: [{ id: 30019, count: 10 }] }]);
                })
            }

        })
    }

}