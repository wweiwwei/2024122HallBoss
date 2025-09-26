import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class BanquetShopTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**商店类型*/
	public ShopType :number;
	/**材料ID|数量*/
	public Materiai :number[]=[];
	/**解锁条件*/
	public Unlock :number;
	/**积分消耗*/
	public Integral :number;
	/**钻石消耗*/
	public diamond :number;
	/**粉钻消耗*/
	public pinkDiamond :number;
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
			this.ShopType=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Materiai.push(parseInt(ss[i]));
			}
		}
		
		if(str[3]!=null)
		{
			this.Unlock=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.Integral=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.diamond=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.pinkDiamond=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.Limit=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.Tip=strs[8];
		}
	}


	public create():BanquetShopTbl
	{
		return new BanquetShopTbl();
	}
}