import NetworkManager from "../DataManager/NetworkManager";
import Secure from "../Framework/Secure/Secure";

export default class PlayerInfoNetWorkHelper {

    /**
    * 获取充值信息
    * 
    */
    static getOrderList() {
        return new Promise<OrderListResult>((resolve, reject) => {
            NetworkManager.post("playerOrder/getOrderList", {}, (e) => {
                console.log("playerOrder/getOrderList", e);
                if (e.data.errCode === 0) {
                    e.data.data = JSON.parse(Secure.AESDecrypt(e.data.data));
                    e.data.cdKey = JSON.parse(Secure.AESDecrypt(e.data.cdKey));
                    resolve(e.data);
                } else {
                    reject();
                }
            }, () => {
                reject();
            });
        })
    }

}

export type OrderListResult = {
    data: { orderId: string, time: number, itemId: number }[];
    cdKey: { time: number, price: number }[];
    total: number;
}