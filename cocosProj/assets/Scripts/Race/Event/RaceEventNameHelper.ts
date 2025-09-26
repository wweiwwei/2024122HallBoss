import { RacePlayerData } from "../Data/RacePlayerManager";

export default class RaceEventNameHelper {

    public static getRacePlayerEventName<T extends keyof RacePlayerData>(key: T){
        return "RefreshRacePlayer"+key;
    }

}