import cv2 as cv 
from ultralytics import YOLO
if __package__: 
  from .process_photos import process_photo
  from .utils import draw_points, write_image, draw_point
else: 
  from process_photos import process_photo
  from utils import draw_points, write_image, draw_point

def main(): 
  test_image = "/Users/tatewoodward/Coding/Projects/capstone-project/data/testing/board_images/starting_position.jpeg"
  image = cv.imread(test_image)
  processed_image = process_photo(image, "starting_position_2") 

  model = YOLO("/Users/tatewoodward/Coding/Projects/capstone-project/models/Cropped_100/weights/best.pt")
  results = model.predict(processed_image)
  board = create_piece_board(results)

  # print()
  # print_board(board) 
  # print(generate_fen_pieces(board))
  # print(convert_numbers_to_spaces(generate_fen_pieces(board)))
  # print(convert_spaces_to_numbers(convert_numbers_to_spaces(generate_fen_pieces(board))))

def create_piece_board(model_output): 
  board = [[None for _ in range(8)] for _ in range(8)]

  for result in model_output:
    for box in result.boxes:
      piece_type = result.names[int(box.cls[0])]
      x, y, width, height = box.xywh[0].tolist()
      confidence = float(box.conf[0])
      piece_center = (x, y) 
      square_coords = find_closest_square(piece_center) 
      board[square_coords[0]][square_coords[1]] = (piece_type, confidence)
  return board

def find_closest_square(piece_center: tuple[float, float]) -> tuple[int, int]: 
  IMAGE_SIZE = 1640
  EDGE_PADDING = 75
  square_length = IMAGE_SIZE / 8

  row = int((piece_center[0] - EDGE_PADDING) / square_length) 
  column = int((piece_center[1] - EDGE_PADDING) / square_length) 
  return (int(row), int(column)) 

# creates the part of the fen string responsible for piece positions
def generate_fen_pieces(piece_board) -> str: 
  fen_string = ""
  piece_to_fen = {
    "black_pawn" : "p", 
    "black_knight" : "n", 
    "black_bishop" : "b", 
    "black_queen" : "q", 
    "black_king": "k", 
    "black_rook" : "r", 
    "white_pawn" : "P", 
    "white_knight": "N",
    "white_bishop" : "B", 
    "white_queen" : "Q", 
    "white_king" : "K", 
    "white_rook" : "R"
  }

  for row in range(8): 
    space_counter = 0
    for col in range(8): 
      if piece_board[col][row] != None: 
        if space_counter > 0: 
          fen_string += str(space_counter)
          space_counter = 0
        fen_string += piece_to_fen[piece_board[col][row][0]]
      else: 
        space_counter += 1
    if space_counter > 0: 
      fen_string += str(space_counter)
    fen_string += "/"
  return fen_string[:-1]

def generate_fen_string(piece_board) -> str: 
  fen_string = generate_fen_pieces(piece_board)
  fen_string = add_castle_rights(fen_string, True, True, True, True) 
  fen_string = add_en_passant_eligibility(fen_string, "") 
  fen_string = add_halfmove(fen_string, 0)
  fen_string = add_fullmove(fen_string, 25) 
  return fen_string

def add_player_turn(fen_string: str, blacks_turn: bool) -> str:
  fen_string += " "
  if blacks_turn: 
    fen_string += "b"
  else: 
    fen_string += "w"
  return fen_string

def add_castle_rights(fen_string: str, black_kingside: bool, black_queenside: bool, white_kingside: bool, white_queenside: bool) -> str: 
  fen_string += " "
  if black_kingside: 
    fen_string += "k"
  if black_queenside: 
    fen_string += "q"
  if white_kingside: 
    fen_string += "K"
  if white_queenside: 
    fen_string += "Q"
  if not black_kingside and not black_queenside and not white_kingside and not white_queenside: 
    fen_string += "-"
  return fen_string

def add_en_passant_eligibility(fen_string: str, en_passant_eligible: str) -> str: 
  # maybe add a check to make sure en_passant_eligible is in fact a square with a pawn on it... 
  fen_string += " "
  if en_passant_eligible != "":
    fen_string += en_passant_eligible
  else: 
    fen_string += "-"
  return fen_string

# the last components of the fen string are halfmove and fullmove
# haflmove is how many moves since the last pawn move... i will assume this is 0 because I can't expect the user to know this 
# fullmove is how many total moves have happened in the game... I also can't reasonably assume that the user will know this 
def add_halfmove(fen_string: str, halfmove: int) -> str: 
  fen_string += " " + str(halfmove)
  return fen_string

def add_fullmove(fen_string: str, fullmove: int) -> str: 
  fen_string += " " + str(fullmove) 
  return fen_string

def rule_out_castle_rights(partial_fen: str): 
  castle_rights = ""
  spaced_fen = convert_numbers_to_spaces(partial_fen)

  if spaced_fen[9 * 7 + 4] == 'K': 
    if spaced_fen[9 * 7 + 7] == 'R': 
      castle_rights += 'K'
    if spaced_fen[9 * 7] == 'R':
      castle_rights += 'Q'
  if spaced_fen[4] == 'k':
    if spaced_fen[7] == 'r': 
      castle_rights += 'k'
    if spaced_fen[0] == 'r':
      castle_rights += 'q'
  return castle_rights
  
def print_board(board): 
  for x in range(8): 
    for y in range(8): 
      if board[x][y] == None: 
        print("0", end=" ")
      else: 
        print(board[x][y][0], end=" ")
    print()

def convert_numbers_to_spaces(fen_string: str) -> str: 
  new_fen = ""
  for char in fen_string: 
    if char < '0' or char > '9': 
      new_fen += char
    else: 
      for _ in range(int(char)): 
        new_fen += ' '
  return new_fen

def convert_spaces_to_numbers(fen_string: str) -> str: 
  new_fen = ""
  space_counter = 0
  for char in fen_string: 
    if char != ' ': 
      if space_counter > 0: 
        new_fen += str(space_counter)
        space_counter = 0
      new_fen += char
    else: 
      space_counter += 1
  return new_fen

if __name__ == "__main__": 
  main()