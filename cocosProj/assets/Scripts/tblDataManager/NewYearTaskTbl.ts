import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class NewYearTaskTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**天数*/
	public Day :number;
	/**任务id*/
	public TaskId :number;
	/**积分*/
	public Score :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Day=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.TaskId=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.Score=parseInt(strs[3]);
		}
	}


	public create():NewYearTaskTbl
	{
		return new NewYearTaskTbl();
	}
}