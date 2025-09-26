
import { PeakArenaConfigResult } from "../DataManager/NetworkManager";
export default class PeakArenaStateHelper {

    private static _instance: PeakArenaStateHelper;

    public static get s_instance(): PeakArenaStateHelper {
        if (!PeakArenaStateHelper._instance) {
            PeakArenaStateHelper._instance = new PeakArenaStateHelper();
        }
        return PeakArenaStateHelper._instance;
    }
    constructor() {
    }
    private config: PeakArenaConfigResult;
    private infoInited = false;
    private areaList: string[] = [];
}
