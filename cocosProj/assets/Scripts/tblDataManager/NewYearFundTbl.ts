import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class NewYearFundTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**天数*/
	public day :number;
	/**免费奖励ID|数量*/
	public freeGet :number[]=[];
	/**免费钻石数量*/
	public freeDiamond :number;
	/**免费金币数量*/
	public freeCoin :number;
	/**充值道具ID|数量*/
	public topupGet :number[]=[];
	/**充值钻石数量*/
	public topupDiamond :number;
	/**充值金币数量*/
	public topupCoin :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.day=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.freeGet.push(parseInt(ss[i]));
			}
		}
		
		if(str[3]!=null)
		{
			this.freeDiamond=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.freeCoin=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.topupGet.push(parseInt(ss[i]));
			}
		}
		
		if(str[6]!=null)
		{
			this.topupDiamond=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.topupCoin=parseInt(strs[7]);
		}
	}


	public create():NewYearFundTbl
	{
		return new NewYearFundTbl();
	}
}