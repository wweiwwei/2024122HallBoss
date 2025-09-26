import ASCAd from "../AndroidSDK/ASCAd";
import EventName from "../Config/EventName";
import GameDataManager from "../DataManager/GameDataManager";
import ManorManager from "../DataManager/ManorManager";
import { Dispatcher } from "../Framework/Events/Dispatcher";

const { ccclass, property } = cc._decorator;

@ccclass
export default class PermanentNode extends cc.Component {
    /** 总在线秒数 */
    totalOnline = 0;
    onLoad(): void {
        window["PermanentNode"] = this;
        cc.game.once(cc.game.EVENT_ENGINE_INITED, () => {
            let oldHandleLoadedTexture = cc.Texture2D.prototype.handleLoadedTexture;
            let optimizedHandleLoadedTexture = function (premultiplied) {
                oldHandleLoadedTexture.call(this, premultiplied)
            }
            cc.Texture2D.prototype.handleLoadedTexture = optimizedHandleLoadedTexture
        });

        cc.game.addPersistRootNode(this.node);
        // cc.systemEvent.on(cc.SystemEvent.EventType.KEY_DOWN, () => {
        //     if (!cc.sys.isNative) return;
        //     ASCAd.getInstance().exitTheGame();
        // })

        this.schedule(() => {
            GameDataManager.s_instance.refreshTime();
            Dispatcher.dispatchEvent(EventName.caluculateNextWeather);
        }, 20);
    }

    update(dt: number): void {
        this.totalOnline += dt;
        GameDataManager.s_instance.addPerformTime(Math.round(dt * 1000));
    }

    private isSetSchedule = false;

    setSchedule() {
        // if (!this.isSetSchedule) {
        //     this.isSetSchedule = true;
        //     this.schedule(() => {
        //         // // 刷新庄园
        //         // ManorManager.s_instance.refreshManor()
        //         // 刷新庄园自动
        //         ManorManager.s_instance.refreshAuto()
        //         // ManorManager.s_instance.refreshPrivilegeTime()
        //         ManorManager.s_instance.refreshAutoTime()
        //     }, 1)

        // }
    }
}

declare global {
    const PermanentNode: PermanentNode;
}