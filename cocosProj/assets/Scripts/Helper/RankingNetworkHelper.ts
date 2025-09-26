import NetworkManager from "../DataManager/NetworkManager";

export default class RankingNetworkHelper {

    /**
    * 获取爬塔排行榜
    * 
    */
    static towerRanking() {
        return new Promise<TowerRankingResult>((resolve, reject) => {
            NetworkManager.post("/ranking/tower", {}, (e) => {
                console.log("/ranking/tower", e);
                if (e.data.errCode === 0) {
                    resolve(e.data);
                } else {
                    reject();
                }
            }, () => {
                reject();
            })
        })
    }

}

export type TowerRankingResult = {
    rank: { playerName: string, tower: number }[]; // 排行榜
}