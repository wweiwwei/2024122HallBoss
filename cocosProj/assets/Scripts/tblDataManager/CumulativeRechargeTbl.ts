import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class CumulativeRechargeTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**累充等级*/
	public Lv :number;
	/**累充称号*/
	public LvName :string;
	/**累充称号*/
	public text1 :string;
	/**充值累计*/
	public chargeCumulative :number;
	/**美元累充*/
	public dollarCumulative :number;
	/**奖励奖品id*/
	public ChargeRewardIdList :number[]=[];
	/**奖励奖品数量*/
	public ChargeRewardCountList :number[]=[];
	/**技能池*/
	public Skills :number[]=[];
	/**提示描述*/
	public Tips :string;
	/**提示描述*/
	public text2 :string;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Lv=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.LvName=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.text1=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.chargeCumulative=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.dollarCumulative=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.ChargeRewardIdList.push(parseInt(ss[i]));
			}
		}
		
		if(str[7]!=null)
		{
			
			var ss :string[] = strs[7].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.ChargeRewardCountList.push(parseInt(ss[i]));
			}
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Skills.push(parseInt(ss[i]));
			}
		}
		
		if(str[9]!=null)
		{
			this.Tips=strs[9];
		}
		
		if(str[10]!=null)
		{
			this.text2=strs[10];
		}
	}


	public create():CumulativeRechargeTbl
	{
		return new CumulativeRechargeTbl();
	}
}