import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class ConsumerDayExchangeTbl extends ConfigBase{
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
	/**单价（活动货币）*/
	public Price :number;
	/**消耗ID*/
	public costId :number;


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
			this.Price=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.costId=parseInt(strs[6]);
		}
	}


	public create():ConsumerDayExchangeTbl
	{
		return new ConsumerDayExchangeTbl();
	}
}