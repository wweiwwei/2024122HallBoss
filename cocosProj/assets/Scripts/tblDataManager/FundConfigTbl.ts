import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class FundConfigTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**通行证编号*/
	public fundCode :number;
	/**类型*/
	public type :string;
	/**对应充值id*/
	public packageId :number;
	/**现金价值文本*/
	public valueTxt :string;
	/**现金价值文本*/
	public text1 :string;
	/**入口按钮图片资源(NeoShop下)*/
	public ToggleImg :string;
	/**基金名*/
	public FundName :string;
	/**基金名*/
	public text2 :string;
	/**场景入口图标资源*/
	public EntranceImg :string;
	/**窗口图片资源*/
	public imgs :string[]=[];
	/**活动时间*/
	public fundTime :string[]=[];
	/**活动时间文本*/
	public fundTimeStr :string;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.fundCode=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.type=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.packageId=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.valueTxt=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.text1=strs[5];
		}
		
		if(str[6]!=null)
		{
			this.ToggleImg=strs[6];
		}
		
		if(str[7]!=null)
		{
			this.FundName=strs[7];
		}
		
		if(str[8]!=null)
		{
			this.text2=strs[8];
		}
		
		if(str[9]!=null)
		{
			this.EntranceImg=strs[9];
		}
		
		if(str[10]!=null)
		{
			
			var ss :string[] = strs[10].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.imgs.push(ss[i]);
			}
		}
		
		if(str[11]!=null)
		{
			
			var ss :string[] = strs[11].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.fundTime.push(ss[i]);
			}
		}
		
		if(str[12]!=null)
		{
			this.fundTimeStr=strs[12];
		}
	}


	public create():FundConfigTbl
	{
		return new FundConfigTbl();
	}
}