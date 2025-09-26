import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class EventTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**id*/
	public id :number;
	/**事件名*/
	public Name :string;
	/**事件名*/
	public text1 :string;
	/**描述（文案）*/
	public Description :string;
	/**描述（文案）*/
	public text2 :string;
	/**事件类型*/
	public Tpye :number;
	/**触发条件*/
	public TriggerCondition :number[]=[];
	/**独立概率*/
	public Probability :number;
	/**事件需求*/
	public Demand :number[]=[];
	/**金币奖励x*/
	public CoinReward :string;
	/**钻石奖励y*/
	public DiamondReward :number;
	/**材料奖励z*/
	public MaterialReward :number[]=[];
	/**奖杯奖励a*/
	public TrophyReward :string;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Name=strs[1];
		}
		
		if(str[2]!=null)
		{
			this.text1=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.Description=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.text2=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.Tpye=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.TriggerCondition.push(parseInt(ss[i]));
			}
		}
		
		if(str[7]!=null)
		{
			this.Probability=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Demand.push(parseInt(ss[i]));
			}
		}
		
		if(str[9]!=null)
		{
			this.CoinReward=strs[9];
		}
		
		if(str[10]!=null)
		{
			this.DiamondReward=parseInt(strs[10]);
		}
		
		if(str[11]!=null)
		{
			
			var ss :string[] = strs[11].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.MaterialReward.push(parseInt(ss[i]));
			}
		}
		
		if(str[12]!=null)
		{
			this.TrophyReward=strs[12];
		}
	}


	public create():EventTbl
	{
		return new EventTbl();
	}
}