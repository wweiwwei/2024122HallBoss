import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class StatueSkillTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**技能名称*/
	public Name :string;
	/**技能描述*/
	public Description :string;
	/**技能图标*/
	public Img :string;
	/**技能加成的属性*/
	public BuffType :number;
	/**目标类型*/
	public BuffTarget :number;
	/**加成量(万分比)*/
	public BuffValue :number;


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
			this.Description=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.Img=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.BuffType=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.BuffTarget=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.BuffValue=parseInt(strs[6]);
		}
	}


	public create():StatueSkillTbl
	{
		return new StatueSkillTbl();
	}
}