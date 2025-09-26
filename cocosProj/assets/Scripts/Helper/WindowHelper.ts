import WindowName, { WindowNameMap, FirstArg } from "../Window/WindowName";
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import MissionManager, { MissionType } from "../DataManager/MissionManager";
import SoundTool from "../DataTool/SoundTool";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import BaseWindow from "../Framework/UI/BaseWindow";
import PlatformConfig from "../Config/PlatformConfig";

export default class WindowHelper {
    private static _instance: WindowHelper;

    public static get s_instance(): WindowHelper {
        if (!WindowHelper._instance) {
            WindowHelper._instance = new WindowHelper();
        }

        return WindowHelper._instance;
    }

    private container: cc.Node;

    setContainer() {
        this.container = cc.find("Canvas");
    }

    private openWndNames: Array<{ wndName: string, node: cc.Node }> = [];

    /**
     * 
     * @param wndName 窗口地址索引
     * @param closeFunc 窗口关闭回调
     * @param param 初始参数
     */
    public async openWnd<WindowKey extends keyof typeof WindowName>
        (key: WindowKey,
            closeFunc?: Function,
            param?: WindowKey extends keyof WindowNameMap ? FirstArg<WindowNameMap[WindowKey]["onShown"]> : any[],
            parent?: cc.Node,
            canMutiOpen: boolean = false) {
        let wndName = null;
        if (WindowName[key].indexOf("Manor/") != -1 && (PlatformConfig.miniGameType === "meituan" || HandsomeMiniGameSDK._platform > 0 || cc.sys.platform === cc.sys.WECHAT_GAME)) {
            wndName = "resources/" + WindowName[key];
        } else {
            wndName = WindowName[key]
        }
        Dispatcher.dispatchEvent(wndName.split("/")[wndName.split("/").length - 1] + "OpenClicked");
        Dispatcher.dispatchEvent(EventName.blockInputEnable, [true])//使得在加载窗口的过程禁止用户操作
        return new Promise<void>((resolve, reject) => {
            GAssets.load(wndName, cc.Prefab, (err, prefab: cc.Prefab) => {
                if (this.isExit(wndName, canMutiOpen)) {
                    Dispatcher.dispatchEvent(EventName.blockInputEnable, [false])
                    return
                };
                if (err == null) {
                    if (wndName === WindowName.News) {
                        MissionManager.s_instance.updateMissionProgress(MissionType.CHECK_NEWS, 0, 1);
                    } else if (wndName === WindowName.ExploreNote) {
                        MissionManager.s_instance.updateMissionProgress(MissionType.EXPLORE_NOTE, 0, 1);
                    }
                    let node = cc.instantiate(prefab);
                    let comp: BaseWindow = node.getComponent(BaseWindow);
                    if (parent) {
                        console.log("parent:", parent.name);
                        node.parent = parent;
                    } else if (this.container) {
                        this.container.addChild(node);
                    } else {
                        cc.director.getScene().addChild(node);
                    }
                    this.setName(wndName, node);
                    console.log("comp =", comp)
                    comp.registerCloseFunc(closeFunc);
                    comp.onShown(param);
                    comp.show(() => {
                        console.log(`frameworklog open ${wndName}`)
                        Dispatcher.dispatchEvent(wndName.split("/")[wndName.split("/").length - 1] + "Open");
                        Dispatcher.dispatchEvent(EventName.blockInputEnable, [false])
                    })
                    const withoutSound = [
                        WindowName.ForceGuide,
                        WindowName.ReadyFight,
                        WindowName.Negotiation,
                        WindowName.Victory,
                        WindowName.Defeat,
                        WindowName.EndBattle,
                        WindowName.OpenRewardAnimation,
                        WindowName.LuckyRewardAnimation,
                        WindowName.CardRewardSettlement,
                        WindowName.Message,
                        WindowName.GM,
                        WindowName.GMLogin
                    ]
                    if (!withoutSound.some(w => w === wndName)) {
                        SoundTool.playEffect(GameDef.SoundOpenWnd);
                    }
                    resolve();
                } else {
                    Dispatcher.dispatchEvent(EventName.blockInputEnable, [false])
                    console.log(err);
                    reject(err);
                }
            });
        })
    }

    public setName(wndName: string, node: cc.Node) {
        this.openWndNames.push({ wndName, node });
    }

    public isOpen(wndName: string) {
        if (wndName) {
            for (let index: number = 0; index < this.openWndNames.length; index++) {
                if (this.openWndNames[index].wndName == wndName
                    && this.openWndNames[index].node.active) {
                    return true;
                }
            }

            return false;
        }
    }

    public isExit(wndName: string, canMutiOpen: boolean = false) {
        if (wndName && wndName != WindowName.Congratulation && !canMutiOpen) {
            for (let index: number = 0; index < this.openWndNames.length; index++) {
                if (this.openWndNames[index].wndName == wndName) {
                    return true;
                }
            }
        }
        return false;
    }

    getWnd(wndName: string): cc.Node {
        return (this.openWndNames.find(wnd => wnd.wndName == wndName) || {}).node;
    }

    isOnlyForceGuideWindow() {
        return this.openWndNames.length === 1 && this.openWndNames[0].wndName === WindowName.ForceGuide;
    }

    isOnlyForceGuideWindowAndMakeWindow() {
        const existForceGuide = this.openWndNames.some(data => data.wndName === WindowName.ForceGuide);
        const existMake = this.openWndNames.some(data => data.wndName === WindowName.Make);
        return (this.openWndNames.length === 2 && existForceGuide && existMake) || (this.openWndNames.length === 1 && this.openWndNames[0].wndName === WindowName.ForceGuide);
    }

    public closeWnd(wndName: string, closeFunc?: Function) {
        if (wndName.indexOf("Manor/") != -1 && (PlatformConfig.miniGameType === "meituan" || HandsomeMiniGameSDK._platform > 0 || cc.sys.platform === cc.sys.WECHAT_GAME)) {
            wndName = "resources/" + wndName;
        } else {
            wndName = wndName
        }
        for (let index: number = this.openWndNames.length - 1; index >= 0; index--) {
            if (this.openWndNames[index].wndName == wndName) {
                let node = this.openWndNames[index].node;
                // SoundTool.playEffect(GameDef.SoundCloseWnd);
                if (!node) {
                    this.openWndNames.splice(index, 1);
                    return;
                }
                this.openWndNames[index].node.getComponent(BaseWindow).hide(() => {
                    node.destroy();
                    if (closeFunc) closeFunc();
                    Dispatcher.dispatchEvent(wndName.split("/")[wndName.split("/").length - 1] + "Close");
                });
                this.openWndNames.splice(index, 1);
                return;
            }
        }
    }

    public closeAllWnd() {
        while (this.openWndNames.length > 0) {
            this.closeWnd(this.openWndNames[0].wndName);
        }
    }

    public reInit() {
        this.openWndNames.forEach(data => {
            if (data.node) {
                data.node.destroy();
            }
        })
        this.openWndNames = [];
        this.setContainer();
    }

    public hideWnd(wndName: string, closeFunc?: Function) {
        for (let index: number = 0; index < this.openWndNames.length; index++) {
            if (this.openWndNames[index].wndName == wndName) {
                // SoundTool.playEffect(GameDef.SoundCloseWnd);
                this.openWndNames[index].node.getComponent(BaseWindow).hide(() => {
                    this.openWndNames[index].node.active = false;
                    if (closeFunc) closeFunc();
                });
                return;
            }
        }
    }

    public showWnd(wndName: string, params) {
        for (let index: number = 0; index < this.openWndNames.length; index++) {
            if (this.openWndNames[index].wndName == wndName) {
                this.openWndNames[index].node.active = true;
                this.openWndNames[index].node.getComponent(BaseWindow).onShown(params);
                return;
            }
        }
    }

    public isOpenWindow() {
        return this.openWndNames.length > 0;
    }
    public getNowSceneName() {
        return cc.director.getScene().name
    }
    public isNowScene(sname: 'MainScene' | 'LoadScene' | 'RaceScene' | 'Manor') {
        let curScene = cc.director.getScene().name
        return curScene === sname
    }
}