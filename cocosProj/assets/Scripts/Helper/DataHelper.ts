import GameDef from "../Config/GameDef";
import { SaveLocalDataConfigHelper } from "../DataTool/SaveLocalDataConfigHelper";
import SaveDataHelper from "./SaveData/SaveDataHelper";

export default class DataHelper {

    private static _instance: DataHelper;

    public static get s_instance(): DataHelper {
        if (!DataHelper._instance) {
            DataHelper._instance = new DataHelper();
        }
        return DataHelper._instance;
    }

    public saveData(localDataKey: string, data: any) {
        SaveLocalDataConfigHelper.s_instance.saveDataItem(localDataKey, data);
    }

    public getData(localDataKey: string, serverDataId: string) {
        if (GameDef.SystemInclude.NetWorkSaveFirst) {
            return SaveDataHelper.s_instance.getServerData(serverDataId);
        } else {
            return SaveLocalDataConfigHelper.s_instance.getDataItem(localDataKey) || SaveDataHelper.s_instance.getServerData(serverDataId);
        }
    }

}
