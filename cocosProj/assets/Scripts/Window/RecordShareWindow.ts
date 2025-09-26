import EventName from "../../Scripts/Config/EventName";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import TodoList, { TodoKeys } from "../../Scripts/Helper/TodoList";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";


const { ccclass, property } = cc._decorator;

@ccclass
export default class RecordShareWindow extends BaseWindow {
    @property(cc.Node) tips: cc.Node[] = [];

    onShown(args?: any[]) {
        let show = args[0];
        if (!PropertyManager.s_instance.get("recordAward")) {
            this.tips[0].active = true;
            this.tips[1].active = false;
        } else {
            this.tips[0].active = false;
            this.tips[1].active = true;
        }
    }

    onHide() {

    }

    shareHandle() {
        HandsomeMiniGameSDK.channelSDK.share().then((id) => {
            if (id != null) {
                // 分享成功了
                if (!PropertyManager.s_instance.get("recordAward")) {
                    GameDataManager.s_instance.saveToServer();
                    WindowHelper.s_instance.closeWnd(WindowName.RecordShareWindow, () => {
                        WindowHelper.s_instance.openWnd("Congratulation", () => {
                            // 修改状态
                            PropertyManager.s_instance.set("recordAward", true);
                            Dispatcher.dispatchEvent(EventName.recordShare);
                            TodoList.s_instance.Next(TodoKeys.CHARGE);
                        }, [{ reward: [{ id: 1, count: 200 }] }]);
                    })
                } else {
                    WindowHelper.s_instance.closeWnd(WindowName.RecordShareWindow, () => {
                        Dispatcher.dispatchEvent(EventName.recordShare);
                    })
                }
            }
            HandsomeMiniGameSDK.channelSDK.clear();
        })
    }

}
