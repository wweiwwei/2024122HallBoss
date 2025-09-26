import GameDataManager from "../DataManager/GameDataManager";
import { SaveLocalDataConfigHelper } from "../DataTool/SaveLocalDataConfigHelper";
import Secure from "../Framework/Secure/Secure";

export default class SaveDataVerifyHelper {

    private static _instance: SaveDataVerifyHelper;

    public static get s_instance(): SaveDataVerifyHelper {
        if (!SaveDataVerifyHelper._instance) {
            SaveDataVerifyHelper._instance = new SaveDataVerifyHelper();
        }
        return SaveDataVerifyHelper._instance;
    }

    getLocalSaveData() {
        try {
            let localSave = null;
            const localData = SaveLocalDataConfigHelper.s_instance.getDataItem("HelloBoss_Game");
            const localMd5Sign = SaveLocalDataConfigHelper.s_instance.getDataItem("HelloBoss_Game_md5");
            // 校验md5
            if (Secure.MD5(localData) != localMd5Sign) {
                return null;
            }
            const str = Secure.Base64Decode(localData);
            localSave = JSON.parse(str);
            if (!localSave || localSave["PlayerId"] !== GameDataManager.s_instance.getUserId()) {
                localSave = null;
            }
            return localSave;
        } catch (error) {
            return null;
        }
    }

    getNetWorkSaveData(data) {
        let networkSave = null;
        if (data != null && data.data != null) {
            const str = Secure.Base64Decode(data.data);
            networkSave = JSON.parse(str);
        }
        return networkSave;
    }


}