export class StorageUtil{

    static put(key:string,value){
        cc.sys.localStorage.setItem(key,JSON.stringify(value))
    }

    static get(key:string){
        if (!cc.sys.localStorage.getItem(key)) {
            return null
        }
        return JSON.parse(cc.sys.localStorage.getItem(key))
    }
}
