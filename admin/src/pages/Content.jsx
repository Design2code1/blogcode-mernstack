import {
  Button,
  Menu,
  Modal,
  Pagination,
  Table,
  useMantineColorScheme,
} from "@mantine/core";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import useStore from "../store";
import { useDisclosure } from "@mantine/hooks";
import { useEffect, useState } from "react";
import {
  useAction,
  useContent,
  useDeletePost,
  useComments,
  useDeleteComment,
} from "../hooks/post-hook";
import { formatNumber, updateURL } from "../utils";
import clsx from "clsx";
import { Toaster, toast } from "sonner";
import { AiOutlineEye, AiOutlineSetting } from "react-icons/ai";
import { MdOutlineDeleteOutline, MdMessage } from "react-icons/md";
import moment from "moment";
import { BiDotsVerticalRounded } from "react-icons/bi";
import Loading from "../components/Loading";
import ConfirmDialog from "../components/ConfirmDialog";

const Contents = () => {
  const { colorScheme } = useMantineColorScheme();

  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [visible, { toggle }] = useDisclosure(false);
  const [opened, { open, close }] = useDisclosure(false);

  const { user } = useStore();

  const { data, isPending, mutate } = useContent(toast, toggle, user?.token);
  const useDelete = useDeletePost(toast, user?.token);
  const useActions = useAction(toast, user?.token);
  const fetchComments = useComments();
  const deleteComment = useDeleteComment(user?.token);

  const [selected, setSelected] = useState("");
  const [type, setType] = useState(null);
  const [status, setStatus] = useState(null);
  const [page, setPage] = useState(searchParams.get("page") || 1);

  const [openedComment, setOpenedComment] = useState(false);
  const [commentPostId, setCommentPostId] = useState(null);
  const [commentList, setCommentList] = useState([]);

  const theme = colorScheme === "dark";

  const fetchContent = async () => {
    updateURL({ page, navigate, location });
    mutate(page);
  };

  const handlePerformAction = (val, id, status) => {
    setSelected(id);
    setType(val);
    setStatus(status);
    open();
  };

  const handleActions = () => {
    switch (type) {
      case "delete":
        useDelete.mutate(selected);
        break;
      case "status":
        useActions.mutate({ id: selected, status });
        break;
    }

    fetchContent();
    close();
  };

  const handleOpenComments = async (postId) => {
    try {
      const res = await fetchComments.mutateAsync(postId);
      setCommentList(res?.data ?? []);
      setCommentPostId(postId);
      setOpenedComment(true);
    } catch (err) {
      toast.error("Failed to fetch comments");
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await deleteComment.mutateAsync({ id: commentId, postId: commentPostId });
      setCommentList((prev) => prev.filter((c) => c._id !== commentId));
      toast.success("Comment deleted");
    } catch (err) {
      toast.error("Failed to delete comment");
    }
  };

  useEffect(() => {
    fetchContent();
  }, [page]);

  return (
    <>
      <div className='w-full h-full flex flex-col'>
        <p
          className={clsx(
            "text-lg pb-1 font-semibold",
            theme ? "text-white" : "text-black"
          )}
        >
          Contents (
          <span>
            {data?.data?.length * data?.page +
              " of " +
              data?.totalPost +
              " records"}
          </span>
          )
        </p>

        <Table highlightOnHover withTableBorder>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Post Title</Table.Th>
              <Table.Th>Category</Table.Th>
              <Table.Th>Views</Table.Th>
              <Table.Th>Comments</Table.Th>
              <Table.Th>Post Date</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Action</Table.Th>
            </Table.Tr>
          </Table.Thead>

          <Table.Tbody>
            {data?.data?.map((el) => (
              <Table.Tr key={el._id}>
                <Table.Td className='flex gap-2 items-center'>
                  <img
                    src={el?.img}
                    alt={el?.title}
                    className='w-10 h-10 rounded-full object-cover'
                  />
                  <p className='text-base'>{el?.title}</p>
                </Table.Td>

                <Table.Td>{el?.cat}</Table.Td>

                <Table.Td>
                  <div className='flex gap-1 items-center'>
                    <AiOutlineEye size={18} />
                    {formatNumber(el?.views?.length)}
                  </div>
                </Table.Td>

                <Table.Td onClick={() => handleOpenComments(el._id)}>
                  <div className='flex gap-1 items-center cursor-pointer'>
                    <MdMessage size={18} className='text-slate-500' />
                    {formatNumber(el?.comments?.length)}
                  </div>
                </Table.Td>

                <Table.Td>{moment(el?.createdAt).fromNow()}</Table.Td>

                <Table.Td>
                  <span
                    className={`${
                      el?.status
                        ? "bg-green-700 text-white"
                        : "bg-red-700 text-white"
                    } ${
                      colorScheme === "dark"
                        ? "bg-opacity-30"
                        : "bg-opacity-70"
                    } rounded-full font-semibold px-4 py-1.5`}
                  >
                    {el?.status ? "Active" : "Disabled"}
                  </span>
                </Table.Td>

                <Table.Td width={5}>
                  <Menu
                    transitionProps={{
                      transition: "rotate-right",
                      duration: 150,
                    }}
                    shadow='lg'
                    width={200}
                  >
                    <Menu.Target>
                      <Button>
                        <BiDotsVerticalRounded
                          className={
                            colorScheme === "dark"
                              ? "text-white text-lg"
                              : "text-slate-900 text-lg"
                          }
                        />
                      </Button>
                    </Menu.Target>

                    <Menu.Dropdown>
                      <Menu.Item
                        leftSection={<AiOutlineSetting />}
                        onClick={() =>
                          handlePerformAction("status", el?._id, !el?.status)
                        }
                      >
                        {el?.status ? "Disable" : "Enable"}
                      </Menu.Item>

                      <Menu.Divider />

                      <Menu.Label>Danger zone</Menu.Label>

                      <Menu.Item
                        color='red'
                        leftSection={<MdOutlineDeleteOutline />}
                        onClick={() => handlePerformAction("delete", el?._id)}
                      >
                        Delete Post
                      </Menu.Item>
                    </Menu.Dropdown>
                  </Menu>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>

        <div className='w-full mt-5 flex items-center justify-center'>
          <Pagination
            total={data?.numOfPage}
            siblings={1}
            defaultValue={data?.page}
            withEdges
            onChange={(value) => setPage(value)}
          />
        </div>

        <Loading visible={isPending} />
        <Toaster richColors />
      </div>

      <ConfirmDialog
        message='Are you sure you want to perform this action?'
        opened={opened}
        close={close}
        handleClick={handleActions}
      />

      {/* Comment Modal */}
      <Modal
        opened={openedComment}
        onClose={() => setOpenedComment(false)}
        title="Comments"
        size="lg"
        centered
        overlayProps={{
          backgroundOpacity: 0.55,
          blur: 3,
        }}
      >
        {commentList.length > 0 ? (
          <div className="flex flex-col gap-4 max-h-[400px] overflow-y-auto pr-2">
            {commentList.map((comment) => (
              <div
                key={comment._id}
                className="flex justify-between items-start gap-2 border-b pb-2"
              >
                <div className="flex gap-3 items-start">
                  <img
                    src={comment?.user?.image || "/default.png"}
                    alt={comment?.user?.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-medium text-sm">{comment?.user?.name}</p>
                    <p className="text-xs text-gray-700">{comment?.desc}</p>
                  </div>
                </div>
                <button
                  className="text-red-500 hover:text-red-700"
                  onClick={() => handleDeleteComment(comment._id)}
                >
                  <MdOutlineDeleteOutline size={18} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">No comments yet.</p>
        )}
      </Modal>
    </>
  );
};

export default Contents;


