import { Dispatcher } from "../../Framework/Events/Dispatcher";
import RaceEventName from "../Event/RaceEventName";
import BaseRaceManager from "./BaseRaceManager";
import RaceData from "./RaceData";
import { RaceMissionType } from "./RaceMissionManager";

export default class RaceKnapsackManager extends BaseRaceManager {

    /**
     * {物品id:数量}
     */
    private knapsackData:{
        storage:{[id:number]:number},
        acc:{[id:number]:number},
        accCost:{[id:number]:number}
    };

    constructor(data){
        super();
        this.knapsackData = data||{
            storage:{},
            acc:{},
            accCost:{},
        };
        this.initData();
    }

    getData(){
        return this.knapsackData;
    }

    saveData() {
        
    }

    initData() {
        if(this.knapsackData == null){
            this.knapsackData = {storage:{},acc:{},accCost:{}};
        }
    }

    getAllGoods():{[id:number]:number}{
        return this.knapsackData.storage;
    }

    getAccGoodsById(id:number):number{
        return this.knapsackData.acc[id] || 0;
    }

    getAccCostGoodsById(id:number):number{
        return this.knapsackData.accCost[id] || 0;
    }

    getGoodsById(id:number):number{
        return this.knapsackData.storage[id] || 0;
    }

    addGoods(id:number, count:number = 1){
        if(this.knapsackData.storage[id] == null) {
            this.knapsackData.storage[id] = count;
        } else {
            this.knapsackData.storage[id] += count;
        }
        if(this.knapsackData.acc[id]==null){
            this.knapsackData.acc[id] = count;
        }else{
            this.knapsackData.acc[id]+=count;
        }
        RaceData.s_instance.getManager("Mission").updateRaceMission(RaceMissionType.Commit_Formula,id,count);
        RaceData.s_instance.getManager("Mission").updateRaceMission(RaceMissionType.Commit_Material,id,count);
        this.saveData();
        Dispatcher.dispatchEvent(RaceEventName.refStorage);
    }

    subGoods(id:number, count:number = 1):boolean{
        if(this.knapsackData.storage[id] == null || this.knapsackData.storage[id] < count) return false;
        this.knapsackData.storage[id] -= count;
        if(this.knapsackData.accCost[id]==null){
            this.knapsackData.accCost[id] = count;
        }else{
            this.knapsackData.accCost[id]+=count;
        }
        RaceData.s_instance.getManager("Mission").updateRaceMission(RaceMissionType.Commit_Formula,id,-count);
        RaceData.s_instance.getManager("Mission").updateRaceMission(RaceMissionType.Commit_Material,id,-count);
        this.saveData();
        Dispatcher.dispatchEvent(RaceEventName.refStorage);
        return true;
    }


}