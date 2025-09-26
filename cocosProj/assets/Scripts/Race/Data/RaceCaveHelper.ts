import { Dispatcher } from "../../Framework/Events/Dispatcher";
import RaceEventName from "../Event/RaceEventName";
import RaceNetworkHelper, { RaceCaveListResult } from "../RaceNetworkHelper";

export default class RaceCaveHelper {

    private static _instance: RaceCaveHelper;

    public static get s_instance(): RaceCaveHelper {
        if (!RaceCaveHelper._instance) {
            RaceCaveHelper._instance = new RaceCaveHelper();
        }
        return RaceCaveHelper._instance;
    }

    private data: RaceCaveListResult = null;

    async refresh() {
        this.data = await RaceNetworkHelper.RaceCaveList();
        Dispatcher.dispatchEvent(RaceEventName.RaceRefreshCave);
    }

    getData() {
        return this.data;
    }

}

export enum RaceCaveState {
    Origin = 0,
    Self = 1,
    OtherPlayer = 2,
}