import GameDef from "../../Config/GameDef";
import SoundTool from "../../DataTool/SoundTool";
import BaseWindow from "../../Framework/UI/BaseWindow";

export default class RaceWindowHelper {

    private static _instance: RaceWindowHelper;

    public static get s_instance(): RaceWindowHelper {
        if (!RaceWindowHelper._instance) {
            RaceWindowHelper._instance = new RaceWindowHelper();
        }
        return RaceWindowHelper._instance;
    }

    private container: cc.Node;

    setContainer() {
        this.container = cc.find("Canvas");
    }

    private openWndNames: Array<{ wndName: string, node: cc.Node }> = [];

    /**
     * 
     * @param wndName 窗口绝对地址
     * @param closeFunc 窗口关闭回调
     * @param param 初始参数
     */
    public openWnd(wndName: string, closeFunc?: Function, param?: any[]) {
        console.log(`frameworklog race open ${wndName}`)
        GAssets.load(wndName, cc.Prefab, (err, prefab: cc.Prefab) => {
            if (err == null) {
                if (!this.isExit(wndName)) {
                    let node = cc.instantiate(prefab);
                    let comp: BaseWindow = node.getComponent(BaseWindow);
                    if (this.container) {
                        this.container.addChild(node);
                    } else {
                        cc.director.getScene().addChild(node);
                    }
                    this.setName(wndName, node);
                    comp.registerCloseFunc(closeFunc);
                    comp.onShown(param);
                    const withoutSound = [
                        // RaceWindowName.RaceReadyFight,
                        // RaceWindowName.Negotiation,
                        // RaceWindowName.Victory,
                        // RaceWindowName.Defeat,
                        // RaceWindowName.EndBattle,
                    ]
                    if (withoutSound.indexOf(wndName) === -1) {
                        SoundTool.playEffect(GameDef.SoundOpenWnd);
                    }
                } else {
                    // this.showWnd(wndName, param);
                }
            } else {
                console.log(err);
            }
        });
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

    public isExit(wndName: string) {
        if (wndName) {
            for (let index: number = 0; index < this.openWndNames.length; index++) {
                if (this.openWndNames[index].wndName == wndName) {
                    return true;
                }
            }
            return false;
        }
    }

    getWnd(wndName: string): cc.Node {
        return (this.openWndNames.find(wnd => wnd.wndName == wndName) || {}).node;
    }

    public closeWnd(wndName: string, closeFunc?: Function) {
        for (let index: number = 0; index < this.openWndNames.length; index++) {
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

    public getKnapsackNode() {
        return cc.find("Canvas/RaceScene/MainUI/Bottom/Knapsack");
    }

}