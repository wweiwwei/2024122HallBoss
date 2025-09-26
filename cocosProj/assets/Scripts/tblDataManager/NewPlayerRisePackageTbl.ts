import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class NewPlayerRisePackageTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**下一个推送*/
	public nextPackage :number;
	/**持续时间(小时)*/
	public duration :number;
	/**奖励物品*/
	public reward :number[]=[];
	/**充值Id*/
	public packageId :number;
	/**已购买人数基础值（7月26日为基础）*/
	public basePurchaseCount :number;
	/**每小时增长人数*/
	public groupPerHour :number;
	/**礼包价格*/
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
			this.nextPackage=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.duration=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.reward.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			this.packageId=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.basePurchaseCount=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.groupPerHour=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.Price=parseInt(strs[7]);
		}
	}


	public create():NewPlayerRisePackageTbl
	{
		return new NewPlayerRisePackageTbl();
	}
}