import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class WarOrderConfigTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**战令名称*/
	public WarOrderName :string;
	/**战令类型，与WarOrder表对应类型为1的任务完成后则开启2，顺次开启*/
	public WarOrderType :number;
	/**对应充值id不要重复不然同样视为已购买*/
	public PackageId :number;
	/**横幅图标资源*/
	public BannerImg :string;
	/**价值文本*/
	public ValueTxt :string[]=[];
	/**切换时图片资源*/
	public Imgs :string[]=[];
	/**活动时间*/
	public FundTime :string[]=[];
	/**解锁条件*/
	public UnlockCondition :number[]=[];
	/**解锁需求提示*/
	public UnlockTip :string;
	/**解锁需求提示*/
	public text :string;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.WarOrderName=strs[1];
		}
		
		if(str[2]!=null)
		{
			this.WarOrderType=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.PackageId=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.BannerImg=strs[4];
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.ValueTxt.push(ss[i]);
			}
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Imgs.push(ss[i]);
			}
		}
		
		if(str[7]!=null)
		{
			
			var ss :string[] = strs[7].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.FundTime.push(ss[i]);
			}
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.UnlockCondition.push(parseInt(ss[i]));
			}
		}
		
		if(str[9]!=null)
		{
			this.UnlockTip=strs[9];
		}
		
		if(str[10]!=null)
		{
			this.text=strs[10];
		}
	}


	public create():WarOrderConfigTbl
	{
		return new WarOrderConfigTbl();
	}
}