import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class ConsumerDayBuyTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**金币*/
	public Coin :number;
	/**钻石*/
	public Diamond :number;
	/**物品*/
	public Item :number[]=[];
	/**每日可兑换次数*/
	public Limit :number;
	/**完成充值金额(暂定充值表的id)*/
	public Charge :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Coin=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.Diamond=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Item.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			this.Limit=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.Charge=parseInt(strs[5]);
		}
	}


	public create():ConsumerDayBuyTbl
	{
		return new ConsumerDayBuyTbl();
	}
}