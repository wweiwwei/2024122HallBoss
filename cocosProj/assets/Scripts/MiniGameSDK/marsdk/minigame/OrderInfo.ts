interface info{
    orderId:string
    productId:string
}

export class OrderInfo{
    constructor(props: info) {
        const keys = Object.keys(props)
        keys.map(k => {
          this[k] = props[k]
        })
      }
    
      toJsonString(): string {
        return JSON.stringify(this)
      }
}
