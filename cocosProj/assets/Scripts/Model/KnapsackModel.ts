import EventName from "../Config/EventName";
import { Item } from "../Entity/Item";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import WindowHelper from "../Helper/WindowHelper";

export class KnapsackModel {
    get allStorage(): { [id: number]: number } { return GServer.cache.storage }

    getStorageById(id: number): number {
        const c = this.allStorage[id]
        return c ? c : 0
    }

    checkStorage(item: Item): boolean { return item.count > this.getStorageById(item.id) }

    checkStorageByList(itemList: Item[]): boolean { return itemList.every(i => this.checkStorage(i)) }

    openSelectableChest(cost: Item, selectIndex: number) {
        GServer.request("openSelectableChest", { cost, selectIndex }).then(reward => {
            WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: [reward] }])
        })
    }

    composeEmployeeFrag(fragId: number) {
        GServer.request("composeEmployeeFrag", { fragId }).then(uniqueId => {
            const data = GModel.employee.getEmployeeByUniqueId(uniqueId)
            WindowHelper.s_instance.openWnd("NewEmployeeDetail", null, [data])
        })
    }

    exchangeItem(fromId: number, toId: number, count: number) {
        GServer.request("exchangeItem", { fromId, toId, count }).then(reward => {
            WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: [reward] }])
        })
    }

    exchangeEmployeeFrag(fromId: number, toId: number, count: number) {
        GServer.request("exchangeEmployeeFrag", { fromId, toId, count }).then(reward => {
            WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: [reward] }])
            Dispatcher.dispatchEvent(EventName.updateEmployeeFrag);
        })
    }

}