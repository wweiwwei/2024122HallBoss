import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager"
import DataHelper from "../Helper/DataHelper";

export default class GuidanceManager extends BaseMgr {
    protected id:string = "Guidance";
    protected localDataKey = GameDef.GuidanceData;

    private static _instance:GuidanceManager;

    public static get s_instance():GuidanceManager {
        if(!GuidanceManager._instance) {
            GuidanceManager._instance = new GuidanceManager();
        }
        return GuidanceManager._instance;
    }

    private guidanceList:Array<number>;

    constructor(){
        super();
        this.guidanceList = DataHelper.s_instance.getData(this.localDataKey,this.id) || [];
        this.initData();
    }
    static release() {
        this._instance = null;
    }
    initData() {
        
    }

    getData() {
        return this.guidanceList;
    }

    saveData() {
        DataHelper.s_instance.saveData(this.localDataKey,this.guidanceList);
    }    

    getGuidance(){
        return this.guidanceList;
    }

    addGuidance(task:Array<number>){
        this.guidanceList = task;
        Dispatcher.dispatchEvent(EventName.showGuide, [task[0]]);
        this.saveData();
    }

    finishGuidance(id:number){
        if(id == this.guidanceList[1]){
            this.guidanceList.splice(1, 1);
            if(this.guidanceList.length == 2){
                this.guidanceList[0] = 3;
                Dispatcher.dispatchEvent(EventName.showGuide, [this.guidanceList[0]]);
            } else if(this.guidanceList.length == 1){
                this.guidanceList = [];
            }
        }
        this.saveData();
    }
}