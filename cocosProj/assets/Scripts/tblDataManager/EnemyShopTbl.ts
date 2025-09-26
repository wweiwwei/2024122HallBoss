import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class EnemyShopTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**物品类型*/
	public Type :number;
	/**物品ID*/
	public RewardId :number;
	/**员工碎片*/
	public Frag :number;
	/**物品数量*/
	public Count :number;
	/**单价（外敌积分）*/
	public Price :number;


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
			this.Frag=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.Count=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.Price=parseInt(strs[5]);
		}
	}


	public create():EnemyShopTbl
	{
		return new EnemyShopTbl();
	}
}