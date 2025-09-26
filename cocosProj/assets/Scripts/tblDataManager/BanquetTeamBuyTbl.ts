import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class BanquetTeamBuyTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**商品类型*/
	public ShopItemType :number;
	/**材料ID|数量*/
	public Materiai :number[]=[];
	/**天数*/
	public Day :number;
	/**开启时间*/
	public OpenTime :string;
	/**结束时间*/
	public EndTime :string;
	/**积分消耗*/
	public Integral :number;
	/**钻石消耗*/
	public diamond :number;
	/**粉钻消耗*/
	public pinkDiamond :number;
	/**折扣*/
	public Castoff :number;
	/**提示*/
	public Tip :string;
	/**显示类型*/
	public showType :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.ShopItemType=parseInt(strs[1]);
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
			this.Day=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.OpenTime=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.EndTime=strs[5];
		}
		
		if(str[6]!=null)
		{
			this.Integral=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.diamond=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.pinkDiamond=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			this.Castoff=parseInt(strs[9]);
		}
		
		if(str[10]!=null)
		{
			this.Tip=strs[10];
		}
		
		if(str[11]!=null)
		{
			this.showType=parseInt(strs[11]);
		}
	}


	public create():BanquetTeamBuyTbl
	{
		return new BanquetTeamBuyTbl();
	}
}