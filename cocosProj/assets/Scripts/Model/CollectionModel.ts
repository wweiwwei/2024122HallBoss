export class CollectionModel {

    get allCollection() { return GServer.cache.collectionData }

    upgradeCollection(id: number) {
        GServer.request("upgradeCollection", { id })
    }

    canUpgrade(id: number): boolean {
        const data = this.getCollectionExp(id)
        const require = this.getUpgradeRequire(id);
        if (require < 0) {
            return false;
        }
        return data.exp >= require;
    }

    getUpgradeRequire(id: number) {
        const data = this.getCollectionExp(id)
        const lvKey = data.lv + 1;
        const tbl = GTable.getCollectionTblById(data.id);
        const expMap = GIndex.collection.collectionExpMap;
        const require = expMap[tbl.Quality][lvKey];
        if (require) return require;
        return -1;
    }

    isMaxLv(id: number) {
        const require = this.getUpgradeRequire(id);
        return require < 0;
    }

    isShowRedDot() {
        return Object.keys(this.allCollection).some(id => this.canUpgrade(Number(id)));
    }

    getCollectionExp(id: number) {
        if (this.allCollection[id]) {
            return this.allCollection[id]
        } else {
            return { id, lv: 0, exp: 0 }
        }
    }

    getCollectionBuffTbl(id: number) {
        const exp = this.getCollectionExp(id);
        return GIndex.collection.collectionBuffTbls[id][exp.lv];
    }

    getLevel1CollectionBuffTbl(id: number) {
        return GIndex.collection.collectionBuffTbls[id][1];
    }

    // getCollectionBuff(type: BuffType, TargetId: number) {
    //     let finalbuff = 0;
    //     const relateCollection = GIndex.buff.collectionBuffMap[type];
    //     if (relateCollection) {
    //         relateCollection.forEach(collectionId => {
    //             const buffTbl = this.getCollectionBuffTbl(collectionId);
    //             if (buffTbl) {
    //                 for (let i = 1; i < 4; i++) {
    //                     const buff: number[] = buffTbl["Buff" + i];
    //                     if (buff[0] === type && buff[1] === TargetId) {
    //                         finalbuff += buff[2];
    //                     }
    //                 }
    //             }
    //         })
    //     }
    //     return finalbuff;
    // }


}