export default class Table<R, C, V>{
    private _data: Map<R, Map<C, V>> = new Map()

    get(rowbKey: R): Map<C, V>
    get(rowbKey: R, columnKey: C): V
    get(rowbKey: R, columnKey?: C) {
        if (columnKey === undefined) {
            return this._data.get(rowbKey)
        } else {
            const column = this._data.get(rowbKey)
            if (column) {
                return column.get(columnKey)
            } else {
                return null
            }
        }
    }

    put(rowbKey: R, columnKey: C, value: V): V {
        const column = this._data.get(rowbKey)
        if (column) {
            column.set(columnKey, value)
        } else {
            const newCol = new Map<C, V>()
            newCol.set(columnKey, value)
            this._data.set(rowbKey, newCol)
        }
        return value;
    }

    remove(rowbKey: R, columnKey: C): V {
        const column = this._data.get(rowbKey)
        if (column) {
            const res = column.get(columnKey)
            column.delete(columnKey)
            if (column.size === 0) {
                this._data.delete(rowbKey)
            }
            return res
        } else {
            return null
        }
    }

    foreach(func: (value: V, rowKey: R, columnKey: C) => V): void {
        this._data.forEach((col, rowKey) => {
            col.forEach((value, columnKey) => {
                func(value, rowKey, columnKey)
            })
        })
    }

    // todo 实现以下全部或部分接口
    // contains()
    // clear()
    // containsRow
    // containsColumn
    // containsValue
    // isEmpty
    // size
    // rowKeySet
    // columnKeySet
    // values
    // rowMap
    // columnMap
}