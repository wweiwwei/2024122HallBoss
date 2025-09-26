import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class ChallengePassMapTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**章节*/
	public Chapter :number;
	/**格子信息1*/
	public Col00 :string;
	/**格子信息2*/
	public Col01 :string;
	/**格子信息3*/
	public Col02 :string;
	/**格子信息4*/
	public Col03 :string;
	/**格子信息5*/
	public Col04 :string;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Chapter=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.Col00=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.Col01=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.Col02=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.Col03=strs[5];
		}
		
		if(str[6]!=null)
		{
			this.Col04=strs[6];
		}
	}


	public create():ChallengePassMapTbl
	{
		return new ChallengePassMapTbl();
	}
}