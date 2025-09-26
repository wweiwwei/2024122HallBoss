//游戏数据序列化存储本地
export class SaveLocalDataConfigHelper {
    private static _instance: SaveLocalDataConfigHelper;

    public static get s_instance(): SaveLocalDataConfigHelper {
        if (!SaveLocalDataConfigHelper._instance) {
            SaveLocalDataConfigHelper._instance = new SaveLocalDataConfigHelper();
        }

        return SaveLocalDataConfigHelper._instance;
    }

    // 删除特定的键
    public removeDataItem(itemName: string) {
        if (!itemName) {
            console.error("input right name");
            return;
        }
        // console.log(itemName)
        cc.sys.localStorage.removeItem(itemName);
    }

    //保存类文件
    public saveDataItem(itemName: string, item: any) {
        if (item == undefined || item == null) {
            console.error("item is null or empty");
            return;
        }

        if (!itemName) {
            console.error("input right name");
            return;
        }
        // console.log(itemName)
        cc.sys.localStorage.setItem(itemName, JSON.stringify(item));
    }

    //保存小文件
    //一定要使用当前要储存对象的类目加属性名，规避重复
    public saveLitItem(className: string, itemName: string, item: any) {
        if (!item) {
            console.error("item is null or empty");
            return;
        }

        if (!className || !itemName) {
            console.error("input right name");
            return;
        }

        cc.sys.localStorage.setItem(className + itemName, item);
    }

    public getDataItem(itemName: string) {
        let str: any = cc.sys.localStorage.getItem(itemName);
        if (!str) {
            return null;
        }
        return JSON.parse(str);
    }

    public getLitItem(className: string, itemName: string) {
        let str: any = cc.sys.localStorage.getItem(className + itemName);
        if (!str) {
            console.error("is null or empty fallback item");
            return null;
        }
        return JSON.parse(str);
    }

    public clearInfo() {
        localStorage.clear();
    }
}
