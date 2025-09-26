import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class ManorForceGuideTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**id*/
	public id :number;
	/**下一级引导id*/
	public next :number;
	/**回退任务id*/
	public back :number;
	/**引导文本*/
	public tip :string;
	/**引导文本*/
	public text :string;
	/**触发条件*/
	public TriggerCondition :string[]=[];
	/**结束条件*/
	public GuideEnd :string[]=[];
	/**等待*/
	public pending :number;
	/**是否保存进度不用的字段，改成back实现了*/
	public SaveData :number;
	/**该步骤之后关闭引导窗口*/
	public CloseGuideWindow :number;
	/**不显示引导*/
	public HideGuide :number;
	/**定位节点*/
	public Node :string;
	/**特殊处理*/
	public SpecialDeal :string;
	/**水平偏移量*/
	public xOffset :number;
	/**垂直偏移量*/
	public yOffset :number;
	/**提示是否在下方*/
	public TipInBottom :number;
	/**是否允许通过点击建筑打开建筑详情*/
	public UnBlock :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.next=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.back=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.tip=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.text=strs[4];
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.TriggerCondition.push(ss[i]);
			}
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.GuideEnd.push(ss[i]);
			}
		}
		
		if(str[7]!=null)
		{
			this.pending=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.SaveData=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			this.CloseGuideWindow=parseInt(strs[9]);
		}
		
		if(str[10]!=null)
		{
			this.HideGuide=parseInt(strs[10]);
		}
		
		if(str[11]!=null)
		{
			this.Node=strs[11];
		}
		
		if(str[12]!=null)
		{
			this.SpecialDeal=strs[12];
		}
		
		if(str[13]!=null)
		{
			this.xOffset=parseInt(strs[13]);
		}
		
		if(str[14]!=null)
		{
			this.yOffset=parseInt(strs[14]);
		}
		
		if(str[15]!=null)
		{
			this.TipInBottom=parseInt(strs[15]);
		}
		
		if(str[16]!=null)
		{
			this.UnBlock=parseInt(strs[16]);
		}
	}


	public create():ManorForceGuideTbl
	{
		return new ManorForceGuideTbl();
	}
}