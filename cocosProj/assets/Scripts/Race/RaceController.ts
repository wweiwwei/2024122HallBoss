import PropertyManager from "../DataManager/PropertyManager";
import ToastHelper from "../Helper/ToastHelper";
import WindowHelper from "../Helper/WindowHelper";
import WindowName from "../Window/WindowName";
import RaceData from "./Data/RaceData";
import RaceNetworkHelper from "./RaceNetworkHelper";
import RaceWindowHelper from "./Window/RaceWindowHelper";
import RaceWindowName from "./Window/RaceWindowName";

export default class RaceController {

    private static _instance: RaceController;

    public static get s_instance(): RaceController {
        if (!RaceController._instance) {
            RaceController._instance = new RaceController();
        }
        return RaceController._instance;
    }

    // private raceSceneNode: cc.Node;
    private inited = false;

    constructor() {

    }

    private initRaceScene() {
        this.inited = true;
        // if (this.raceSceneNode) {
        //     this.raceSceneNode.destroy();
        // }
        Promise.all([RaceNetworkHelper.LoadRaceData(), RaceNetworkHelper.RacePlaceInfo()]).then((e) => {
            RaceData.s_instance.initData(e[0].saveData, e[1].info);
            GAssets.load(RaceWindowName.RaceScene, cc.Prefab, (err, prefab: cc.Prefab) => {
                if (err == null) {
                    // this.raceSceneNode = cc.instantiate(prefab);
                    // cc.find("Canvas").addChild(this.raceSceneNode);
                    this.inited = true;
                    this.showRaceScene();
                } else {
                    console.log(err);
                    this.inited = false;
                }
            });
        }, (error) => {
            console.log(error);
            this.inited = false;
            ToastHelper.showTip(MultilingualAllCode.Global.toasttip.nettip1);
        })
    }

    showRaceScene() {
        if (this.inited) {
            WindowHelper.s_instance.reInit();
            RaceWindowHelper.s_instance.reInit();
            cc.director.loadScene(WindowName.RaceWindow);
            let autoMakeData = PropertyManager.s_instance.get("FreeVideoConfig");
            autoMakeData.Make = [0, 0];
            PropertyManager.s_instance.set("FreeVideoConfig", autoMakeData);
            RaceData.s_instance.enterSceneRefresh();
        } else {
            this.initRaceScene();
        }
    }

    hideRaceScene() {
        WindowHelper.s_instance.reInit();
        RaceWindowHelper.s_instance.reInit();
        cc.director.loadScene(WindowName.MainWindow);
    }

    abandonRaceScene() {
        this.hideRaceScene();
        this.inited = false;
    }

}