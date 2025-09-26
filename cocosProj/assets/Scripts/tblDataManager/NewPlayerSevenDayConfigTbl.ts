import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class NewPlayerSevenDayConfigTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**主键*/
	public id :number;
	/**活动编号*/
	public activityCode :number;
	/**活动积分物品id*/
	public pointItem :number;
	/**类型*/
	public type :string;
	/**活动时间*/
	public fundTime :string[]=[];
	/**标题*/
	public title :string;
	/**标题*/
	public text1 :string;
	/**描述*/
	public desc :string;
	/**描述*/
	public text2 :string;
	/**入口图标*/
	public entrance :string;
	/**外观预制体*/
	public theme :string;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.activityCode=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.pointItem=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.type=strs[3];
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.fundTime.push(ss[i]);
			}
		}
		
		if(str[5]!=null)
		{
			this.title=strs[5];
		}
		
		if(str[6]!=null)
		{
			this.text1=strs[6];
		}
		
		if(str[7]!=null)
		{
			this.desc=strs[7];
		}
		
		if(str[8]!=null)
		{
			this.text2=strs[8];
		}
		
		if(str[9]!=null)
		{
			this.entrance=strs[9];
		}
		
		if(str[10]!=null)
		{
			this.theme=strs[10];
		}
	}


	public create():NewPlayerSevenDayConfigTbl
	{
		return new NewPlayerSevenDayConfigTbl();
	}
}