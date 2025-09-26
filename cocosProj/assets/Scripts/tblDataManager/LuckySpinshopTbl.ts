import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class LuckySpinshopTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**物品类型*/
	public Type :number;
	/**物品ID*/
	public RewardId :number;
	/**物品数量*/
	public Count :number;
	/**每日可兑换次数*/
	public Limit :number;
	/**单价（幸运水晶）*/
	public Price :number;
	/**开启条件（称号等级）*/
	public condition :number;
	/**消耗ID*/
	public costId :number;
	/**单个价值*/
	public coin :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Type=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.RewardId=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.Count=parseInt(strs[3]);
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
			this.condition=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.costId=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.coin=parseInt(strs[8]);
		}
	}


	public create():LuckySpinshopTbl
	{
		return new LuckySpinshopTbl();
	}
}