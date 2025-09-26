import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class CatVendorShopTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**兑换类型*/
	public ExchangeType :number;
	/**标题*/
	public Title :string;
	/**标题*/
	public text :string;
	/**材料ID|数量*/
	public Materiai :number[]=[];
	/**等级需求，满足等级才会显示*/
	public LvRequire :number;
	/**如果是1，则说明是粉钻兑换项*/
	public ChargeId :number;
	/**需要花费的道具id*/
	public Cost :number[]=[];
	/**活动期间限购次数*/
	public Limit :number;
	/**不会用到的提示*/
	public Tip :string;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.ExchangeType=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.Title=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.text=strs[3];
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Materiai.push(parseInt(ss[i]));
			}
		}
		
		if(str[5]!=null)
		{
			this.LvRequire=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.ChargeId=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			
			var ss :string[] = strs[7].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Cost.push(parseInt(ss[i]));
			}
		}
		
		if(str[8]!=null)
		{
			this.Limit=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			this.Tip=strs[9];
		}
	}


	public create():CatVendorShopTbl
	{
		return new CatVendorShopTbl();
	}
}