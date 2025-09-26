import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RecruitActivityConfigTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**id*/
	public id :number;
	/**活动代码*/
	public ActivityCode :number;
	/**类型*/
	public Type :number;
	/**活动时间(新人活动)*/
	public Time :number[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.ActivityCode=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.Type=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Time.push(parseInt(ss[i]));
			}
		}
	}


	public create():RecruitActivityConfigTbl
	{
		return new RecruitActivityConfigTbl();
	}
}